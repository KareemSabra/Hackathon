import { camelCase } from 'change-case'
import { z } from 'zod/v4'

import { AttachmentReferenceType } from '../../enums/AttachmentReferenceType'
import { attachmentColumns } from '../../schemas/attachments'
import type { PlainAttachment } from '../../types/PlainAttachment'

import { OrderBy } from '@/core/database/enums/OrderBy'
import type { ValidatorContext } from '@/core/validator/types/ValidatorContext'

export default class AttachmentsValidator {
	constructor(protected context: ValidatorContext) {}

	list() {
		return z.object({
			sort_by: z
				.string()
				.toLowerCase()
				.transform((value) => camelCase(value) as keyof PlainAttachment)
				.refine((value) => attachmentColumns.includes(value))
				.optional(),
			order_by: z.enum(OrderBy).optional(),
			page: z.preprocess((val) => Number(val), z.number().int().positive()).optional(),
			per_page: z.preprocess((val) => Number(val), z.number().int().positive().min(1)).optional(),
			search: z.string().min(1).max(255).optional(),
			organization_id: z.uuidv7().optional(),
			reference_id: z.uuidv7().optional(),
			reference_type: z.enum(AttachmentReferenceType).optional(),
		})
	}

	show() {
		return z.object({ id: z.uuidv7() })
	}

	create() {
		const maxSize = 25 * 1024 * 1024
		const acceptedExtensions = [
			'png',
			'jpeg',
			'jpg',
			'heif',
			'pdf',
			'docx',
			'doc',
			'pages',
			'txt',
			'sheet',
			'xlsx',
			'csv',
			'numbers',
			'pptx',
			'ppt',
			'key',
		]

		return z.object({
			file: z
				.instanceof(File)
				.refine((file) => {
					return file && file.size > 0
				}, this.context.i18n.t('validation.attachments.File_Required'))
				.refine(
					(file) => {
						return file.size <= maxSize
					},
					this.context.i18n.t('validation.attachments.Max_File_Size', { maxSize: 25 })
				)
				.refine(
					(file) => {
						if (!file) return false
						const fileExtension = file.name.split('.').pop()?.toLowerCase()
						return fileExtension ? acceptedExtensions.includes(fileExtension) : false
					},
					this.context.i18n.t('validation.attachments.Accepted_File_Extensions', {
						acceptedExtensions: acceptedExtensions.join(', '),
					})
				),
			reference_type: z.enum(AttachmentReferenceType),
		})
	}

	update() {
		return z.object({
			// Add your code here
		})
	}
}
