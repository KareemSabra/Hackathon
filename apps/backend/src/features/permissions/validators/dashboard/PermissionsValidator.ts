import { camelCase } from 'change-case'
import { z } from 'zod/v4'

import { permissionColumns } from '../../schemas/permissions'
import type { PlainPermission } from '../../types/PlainPermission'

import { OrderBy } from '@/core/database/enums/OrderBy'
import type { ValidatorContext } from '@/core/validator/types/ValidatorContext'

export default class PermissionsValidator {
	constructor(protected context: ValidatorContext) {}

	list() {
		return z.object({
			sort_by: z
				.string()
				.toLowerCase()
				.transform((value) => camelCase(value) as keyof PlainPermission)
				.refine((value) => permissionColumns.includes(value))
				.optional(),
			order_by: z.enum(OrderBy).optional(),
			page: z.preprocess((val) => Number(val), z.number().int().positive()).optional(),
			per_page: z.preprocess((val) => Number(val), z.number().int().positive().min(1)).optional(),
			search: z.string().min(1).max(255).optional(),
		})
	}

	show() {
		return z.object({
			id: z.string().transform((val) => Number(val)),
		})
	}
}
