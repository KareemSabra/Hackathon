import { v2 as cloudinary } from 'cloudinary'
import { customAlphabet } from 'nanoid'

import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

import Attachments from '../repositories/Attachments'
import { attachments } from '../schemas/attachments'

import { env } from '@/core/env'
import { logger } from '@/core/logger'
import { convertFileToBase64 } from '@/helpers'

export type UploadedFile = {
	/** Name the file was stored with. */
	fileName: string
	/** Public URL the file can be loaded from. */
	url: string
}

export default class AttachmentsServices {
	/** Folder (relative to the backend root) where files are stored when Cloudinary is not configured. */
	static readonly localUploadsDirectory = join(process.cwd(), 'uploads')

	static async getBase64String(attachmentId: string): Promise<string> {
		const attachment = await Attachments.findBy(attachments.id, attachmentId)

		if (!attachment) {
			return ''
		}

		const base64String = await convertFileToBase64(attachment.fileUrl)

		return base64String
	}

	private static get isCloudinaryConfigured(): boolean {
		const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = env.variables

		return Boolean(CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET)
	}

	/**
	 * Uploads a file to Cloudinary when it is configured, otherwise stores it on the local disk
	 * (served by `GET /dashboard/uploads/:folder/:fileName`).
	 */
	static async uploadFile(file: File, referenceType: string): Promise<UploadedFile> {
		const nanoid = customAlphabet('abcdefghijklmnopqrstuvwxyz0123456789', 21)
		const extension = file.name.split('.').pop()?.toLowerCase() ?? 'bin'
		const fileName = `${nanoid()}.${extension}`
		const buffer = Buffer.from(await file.arrayBuffer())

		if (this.isCloudinaryConfigured) {
			const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = env.variables

			cloudinary.config({
				cloud_name: CLOUDINARY_CLOUD_NAME,
				api_key: CLOUDINARY_API_KEY,
				api_secret: CLOUDINARY_API_SECRET,
			})

			try {
				const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
					cloudinary.uploader
						.upload_stream(
							{
								public_id: fileName.replace(/\.[^.]+$/, ''),
								folder: `${env.currentEnv}/${referenceType}`,
								resource_type: 'auto',
								use_filename: false,
								unique_filename: false,
								overwrite: true,
							},
							(error, uploadResult) => {
								if (error || !uploadResult) {
									reject(error ?? new Error('Empty Cloudinary response'))
									return
								}

								resolve(uploadResult)
							}
						)
						.end(buffer)
				})

				return { fileName, url: result.secure_url }
			} catch (error) {
				logger.error('Cloudinary upload error:', error)
				throw error
			}
		}

		const directory = join(this.localUploadsDirectory, referenceType)
		await mkdir(directory, { recursive: true })
		await Bun.write(join(directory, fileName), buffer)

		const baseUrl = env.variables.APP_URL.replace(/\/$/, '')

		return { fileName, url: `${baseUrl}/v1/dashboard/uploads/${referenceType}/${fileName}` }
	}
}
