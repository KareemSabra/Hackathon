import type { UploadApiResponse } from 'cloudinary'
import { v2 as cloudinary } from 'cloudinary'
import { customAlphabet } from 'nanoid'

import Attachments from '../repositories/Attachments'
import { attachments } from '../schemas/attachments'

import { env } from '@/core/env'
import { logger } from '@/core/logger'
import { convertFileToBase64 } from '@/helpers'

export default class AttachmentsServices {
	static async getBase64String(attachmentId: string): Promise<string> {
		const attachment = await Attachments.findBy(attachments.id, attachmentId)

		if (!attachment) {
			return ''
		}

		const base64String = await convertFileToBase64(attachment.fileUrl)

		return base64String
	}

	// static async uploadFile(file: File, referenceType: string) {
	// 	const nanoid = customAlphabet('abcdefghijklmnopqrstuvwxyz0123456789', 21)

	// 	const publicKey = env.variables.IMAGEKIT_PUBLIC_KEY
	// 	const privateKey = env.variables.IMAGEKIT_PRIVATE_KEY
	// 	const urlEndpoint = env.variables.IMAGEKIT_URL_ENDPOINT
	// 	const currentEnvironment = env.currentEnv

	// 	const filePath = `${currentEnvironment}/${referenceType}/`

	// 	const contentType = file.type.includes('vnd.openxmlformats-officedocument')
	// 		? `application/${file.name.split('.').pop()}`
	// 		: file.type
	// 	const fileType = contentType.split('/')[1]
	// 	const fileName = `${nanoid()}.${fileType}`

	// 	const fileBuffer = await file.arrayBuffer()

	// 	logger.info('File Name:', fileName)
	// 	logger.info('File Type:', fileType)
	// 	logger.info('File Buffer:', fileBuffer)
	// 	logger.info('File Path:', filePath)
	// 	logger.info('File Content Type:', contentType)
	// 	logger.info('File Reference Type:', referenceType)
	// 	logger.info('File Current Environment:', currentEnvironment)
	// 	// initialize imageKit service
	// 	const imageKitService = new ImageKit({
	// 		publicKey,
	// 		privateKey,
	// 		urlEndpoint,
	// 	})

	// 	logger.info('Uploading File to ImageKit...')
	// 	logger.info(JSON.stringify(imageKitService))
	// 	const uploadResponse = await imageKitService.upload({
	// 		file: Buffer.from(fileBuffer),
	// 		fileName,
	// 		folder: filePath,
	// 		useUniqueFileName: false,
	// 	})

	// 	logger.info('Upload Response:', uploadResponse)

	// 	return uploadResponse
	// }

	static async uploadFile(file: File, referenceType: string): Promise<void> {
		const nanoid = customAlphabet('abcdefghijklmnopqrstuvwxyz0123456789', 21)

		// 	// Configuration
		// 	cloudinary.config({
		// 		cloud_name: env.variables.CLOUDINARY_CLOUD_NAME,
		// 		api_key: env.variables.CLOUDINARY_API_KEY,
		// 		api_secret: env.variables.CLOUDINARY_API_SECRET,
		// 	})

		// 	const currentEnvironment = env.currentEnv
		// 	const filePath = `${currentEnvironment}/${referenceType}`

		// 	const contentType = file.type.includes('vnd.openxmlformats-officedocument')
		// 		? `application/${file.name.split('.').pop()}`
		// 		: file.type
		// 	const fileType = contentType.split('/')[1]
		// 	const fileName = `${nanoid()}.${fileType}`

		// 	// Convert file to buffer properly
		// 	const fileBuffer = await file.arrayBuffer()
		// 	const buffer = Buffer.from(fileBuffer)

		// 	// Convert to base64 for Cloudinary upload
		// 	const base64Data = `data:${contentType};base64,${buffer.toString('base64')}`

		// 	logger.info('File Name:', fileName)
		// 	logger.info('File Type:', fileType)
		// 	logger.info('File Path:', filePath)
		// 	logger.info('File Content Type:', contentType)
		// 	logger.info('File Reference Type:', referenceType)
		// 	logger.info('File Current Environment:', currentEnvironment)
		// 	logger.info('Uploading File to Cloudinary...')

		// 	try {
		// 		const uploadResult = await cloudinary.uploader.upload(base64Data, {
		// 			public_id: fileName,
		// 			folder: filePath,
		// 			use_filename: false,
		// 			unique_filename: false,
		// 			overwrite: true,
		// 			resource_type: 'auto', // Auto-detect if it's image, video, or raw file
		// 		})

		// 		logger.info('Upload Response:', uploadResult)
		// 		return uploadResult
		// 	} catch (error) {
		// 		logger.error('Cloudinary upload error:', error)
		// 		throw new Error(`Failed to upload file to Cloudinary: ${error}`)
		// 	}
	}
}
