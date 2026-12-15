import { camelCase } from 'change-case'
import { z } from 'zod/v4'

import { LogReferenceType } from '../../enums/LogReferenceType'
import { logColumns } from '../../schemas/logs'
import type { PlainLog } from '../../types/PlainLog'

import { OrderBy } from '@/core/database/enums/OrderBy'
import type { ValidatorContext } from '@/core/validator/types/ValidatorContext'
import { LogAction } from '@/enums/Action'

export default class LogsValidator {
	constructor(protected context: ValidatorContext) {}

	list() {
		return z.object({
			sort_by: z
				.string()
				.toLowerCase()
				.transform((value) => camelCase(value) as keyof PlainLog)
				.refine((value) => logColumns.includes(value))
				.optional(),
			order_by: z.enum(OrderBy).optional(),
			page: z.preprocess((val) => Number(val), z.number().int().positive()).optional(),
			per_page: z.preprocess((val) => Number(val), z.number().int().positive().min(1)).optional(),
			search: z.string().min(1).max(255).optional(),
			reference_id: z.uuidv7().optional(),
			reference_type: z.enum(LogReferenceType).optional(),
			action: z.enum(LogAction).optional(),
			user_id: z.uuidv7().optional(),
		})
	}

	show() {
		return z.object({ id: z.uuidv7() })
	}

	create() {
		return z.object({
			// Add your code here
		})
	}

	update() {
		return z.object({
			// Add your code here
		})
	}
}
