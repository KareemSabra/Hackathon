import { eq } from 'drizzle-orm'

import Attachments from '../../repositories/Attachments'
import { attachments } from '../../schemas/attachments'
import AttachmentsSerializer from '../../serializers/dashboard/AttachmentsSerializer'
import AttachmentsServices from '../../services/AttachmentsServices'
import type { Attachment } from '../../types/Attachment'
import AttachmentsValidator from '../../validators/dashboard/AttachmentsValidator'

import { appConfig } from '@/config/appConfig'
import type { PaginatedResults } from '@/core/drizzle/types/PaginatedResults'
import type { HTTPContext } from '@/core/http/types/HTTPContext'
import { logger } from '@/core/logger'

export default class AttachmentsController {
	// ----------------------------------------------------------------------------------------------------
	// MARK: List Attachments
	// ----------------------------------------------------------------------------------------------------
	public static async index({ response, validator, serializer }: HTTPContext) {
		const query = await validator.validateQuery(AttachmentsValidator, 'list')
		const referenceId = query.reference_id
		const referenceType = query.reference_type

		const fetchedAttachments: PaginatedResults<Attachment> = await Attachments.paginateAll({
			filters: [
				referenceId ? eq(attachments.referenceId, referenceId) : undefined,
				referenceType ? eq(attachments.referenceType, referenceType) : undefined,
			],
			orderBy: [
				{
					column: query.sort_by ?? appConfig.database.sortBy,
					direction: query.order_by ?? appConfig.database.orderBy,
				},
			],
			search: {
				columns: [{ column: attachments.id }, { column: attachments.referenceId }],
				value: query.search,
			},
			page: query.page,
			perPage: query.per_page,
		})

		return response.ok(await serializer.serializePaginated(AttachmentsSerializer, 'brief', fetchedAttachments))
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Show Attachments
	// ----------------------------------------------------------------------------------------------------
	public static async show({ response, validator, serializer, i18n }: HTTPContext) {
		const params = await validator.validateParam(AttachmentsValidator, 'show')

		const attachment: Attachment = await Attachments.findOrFail(params.id, {
			message: i18n.t('attachments.Attachment_Not_Found_Message'),
		})

		return response.ok(await serializer.serializeOne(AttachmentsSerializer, 'full', attachment))
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Create Attachments
	// ----------------------------------------------------------------------------------------------------
	public static async create({ response, validator, serializer, i18n }: HTTPContext) {
		const body = await validator.validateBody(AttachmentsValidator, 'create')

		const referenceType = body.reference_type

		const contentType = body.file.type.includes('vnd.openxmlformats-officedocument')
			? `application/${body.file.name.split('.').pop()}`
			: body.file.type
		const fileType = contentType.split('/')[1]

		const originalFileName = body.file.name
		const fileSize = Number((body.file.size / 1024 / 1024).toFixed(2))

		try {
			const uploadResponse = await AttachmentsServices.uploadFile(body.file, referenceType)

			// const attachment = await Attachments.create({
			// 	referenceType,
			// 	fileName: uploadResponse.display_name,
			// 	originalFileName,
			// 	contentType,
			// 	fileType,
			// 	fileSize,
			// 	fileUrl: uploadResponse.url,
			// 	// metadata: uploadResponse,
			// })

			// return response.created(await serializer.serializeOne(AttachmentsSerializer, 'upserted', attachment))
		} catch (error: any) {
			logger.error('ImageKit upload error:', error)

			return response.badRequest({
				message: i18n.t('attachments.Attachment_Upload_Caught_Message'),
			})
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Delete Attachments
	// ----------------------------------------------------------------------------------------------------
	public static async delete({ response, validator, i18n }: HTTPContext) {
		const params = await validator.validateParam(AttachmentsValidator, 'show')

		const attachment = await Attachments.findOrFail(params.id, {
			message: i18n.t('attachments.Attachment_Not_Found_Message'),
		})

		await Attachments.softDelete(attachment.id)

		return response.ok({ message: i18n.t('attachments.Attachment_Deleted_Successfully_Message') })
	}
}
