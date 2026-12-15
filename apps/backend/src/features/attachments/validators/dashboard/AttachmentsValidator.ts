import { camelCase } from 'change-case'
import { z } from 'zod/v4'

import { getAttachmentRule } from '../../constants/attachmentRules'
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
		return z
			.object({
				file: z
					.instanceof(File)
					.refine((file) => {
						return file && file.size > 0
					}, this.context.i18n.t('validation.attachments.File_Required')),
				reference_type: z.enum(AttachmentReferenceType),
			})
			.superRefine((data, ctx) => {
				if (!data.file || data.file.size === 0) return

				const rule = getAttachmentRule(data.reference_type)

				if (data.file.size > rule.maxSizeMB * 1024 * 1024) {
					ctx.addIssue({
						code: 'custom',
						path: ['file'],
						message: this.context.i18n.t('validation.attachments.Max_File_Size', { maxSize: rule.maxSizeMB }),
					})
				}

				const fileExtension = data.file.name.split('.').pop()?.toLowerCase()

				if (!fileExtension || !rule.extensions.includes(fileExtension)) {
					ctx.addIssue({
						code: 'custom',
						path: ['file'],
						message: this.context.i18n.t('validation.attachments.Accepted_File_Extensions', {
							acceptedExtensions: rule.extensions.join(', '),
						}),
					})
				}
			})
	}

	update() {
		return z.object({
			// Add your code here
		})
	}
}
