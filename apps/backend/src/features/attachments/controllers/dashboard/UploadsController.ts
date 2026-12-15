import { join } from 'node:path'

import AttachmentsServices from '../../services/AttachmentsServices'

import type { HTTPContext } from '@/core/http/types/HTTPContext'

export default class UploadsController {
	// ----------------------------------------------------------------------------------------------------
	// MARK: Serve a locally stored upload (used when Cloudinary is not configured)
	// ----------------------------------------------------------------------------------------------------
	public static async show({ params, response, i18n }: HTTPContext) {
		const folder = params.folder ?? ''
		const fileName = params.fileName ?? ''

		// Only plain names are allowed, which rules out path traversal
		if (!/^[_a-z]+$/.test(folder) || !/^[\da-z]+\.[\da-z]+$/i.test(fileName)) {
			return response.notFound({ message: i18n.t('attachments.Attachment_Not_Found_Message') })
		}

		const file = Bun.file(join(AttachmentsServices.localUploadsDirectory, folder, fileName))

		if (!(await file.exists())) {
			return response.notFound({ message: i18n.t('attachments.Attachment_Not_Found_Message') })
		}

		return new Response(file, {
			headers: { 'Cache-Control': 'public, max-age=31536000, immutable' },
		})
	}
}
