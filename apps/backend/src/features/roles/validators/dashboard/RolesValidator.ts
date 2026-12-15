import { camelCase } from 'change-case'
import { eq } from 'drizzle-orm'
import { z } from 'zod/v4'

import { roleColumns } from '../../schemas/roles'
import type { PlainRole } from '../../types/PlainRole'

import { OrderBy } from '@/core/database/enums/OrderBy'
import Utilities from '@/core/utilities'
import { exists, distinct } from '@/core/validator/rules'
import type { ValidatorContext } from '@/core/validator/types/ValidatorContext'
import { permissions } from '@/features/permissions/schemas/permissions'

export default class RolesValidator {
	constructor(protected context: ValidatorContext) {}

	list() {
		return z.object({
			sort_by: z
				.string()
				.transform((value) => camelCase(value) as keyof PlainRole)
				.refine((value) => roleColumns.includes(value))
				.optional(),
			order_by: z.enum(OrderBy).optional(),
			page: z.preprocess((val) => Number(val), z.number().int().positive()).optional(),
			per_page: z.preprocess((val) => Number(val), z.number().int().positive().min(1)).optional(),
			search: z.string().min(2).max(200).optional(),
			has_full_access: z.preprocess((val) => Utilities.boolean(val), z.boolean()).optional(),
			is_active: z.preprocess((val) => Utilities.boolean(val), z.boolean()).optional(),
		})
	}

	show() {
		return z.object({
			id: z.uuidv7(),
		})
	}

	async create() {
		return z.object({
			title: z
				.string()
				.trim()
				.min(1, { message: this.context.i18n.t('validation.string.min', { min: 1 }) })
				.max(200, { message: this.context.i18n.t('validation.string.max', { max: 200 }) }),
			is_active: z.boolean().optional(),
			has_full_access: z.boolean().optional(),
			permission_ids: z
				.array(
					z
						.number()
						.int()
						.positive()
						.check(
							exists({
								table: permissions,
								column: permissions.id,
								filters: [eq(permissions.isActive, true)],
							})
						)
				)
				.check(distinct({ message: this.context.i18n.t('validation.array.distinct') }))
				.optional(),
		})
	}

	update() {
		return z.object({
			title: z
				.string()
				.trim()
				.min(1, { message: this.context.i18n.t('validation.string.min', { min: 1 }) })
				.max(200, { message: this.context.i18n.t('validation.string.max', { max: 200 }) }),
			is_active: z.boolean().optional(),
			has_full_access: z.boolean().optional(),
			permission_ids: z
				.array(
					z
						.number()
						.int()
						.positive()
						.check(
							exists({
								table: permissions,
								column: permissions.id,
								filters: [eq(permissions.isActive, true)],
							})
						)
				)
				.check(distinct({ message: this.context.i18n.t('validation.array.distinct') }))
				.optional(),
		})
	}
}
