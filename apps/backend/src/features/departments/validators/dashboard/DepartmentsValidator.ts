import { camelCase } from 'change-case'
import { eq, not } from 'drizzle-orm'
import { z } from 'zod/v4'

import { departmentColumns, departments } from '../../schemas/departments'
import type { PlainDepartment } from '../../types/PlainDepartment'

import { OrderBy } from '@/core/database/enums/OrderBy'
import Utilities from '@/core/utilities'
import { distinct, exists, unique } from '@/core/validator/rules'
import type { ValidatorContext } from '@/core/validator/types/ValidatorContext'
import { users } from '@/features/users/schemas/users'

export default class DepartmentsValidator {
	constructor(protected context: ValidatorContext) {}

	list() {
		return z.object({
			sort_by: z
				.string()
				.toLowerCase()
				.transform((value) => camelCase(value) as keyof PlainDepartment)
				.refine((value) => departmentColumns.includes(value))
				.optional(),
			order_by: z.enum(OrderBy).optional(),
			page: z.preprocess((val) => Number(val), z.number().int().positive()).optional(),
			per_page: z.preprocess((val) => Number(val), z.number().int().positive().min(1)).optional(),
			search: z.string().min(1).max(255).optional(),
			is_active: z.preprocess((val) => Utilities.boolean(val), z.boolean()).optional(),
		})
	}

	show() {
		return z.object({
			id: z.uuidv7(),
		})
	}

	create() {
		return z.object({
			name: z
				.string()
				.trim()
				.min(1, { message: this.context.i18n.t('validation.string.min', { min: 1 }) })
				.max(200, { message: this.context.i18n.t('validation.string.max', { max: 200 }) })
				.check(unique({ table: departments, column: departments.name })),
			is_active: z.boolean().optional(),
			// The department heads (HODs); omit to keep the current ones, [] to remove them all.
			head_ids: z
				.array(z.uuidv7().check(exists({ table: users, column: users.id })))
				.check(distinct({ message: this.context.i18n.t('validation.array.distinct') }))
				.optional(),
		})
	}

	update() {
		return z.object({
			name: z
				.string()
				.trim()
				.min(1, { message: this.context.i18n.t('validation.string.min', { min: 1 }) })
				.max(200, { message: this.context.i18n.t('validation.string.max', { max: 200 }) })
				.check(
					unique({
						table: departments,
						column: departments.name,
						filters: [not(eq(departments.id, this.context.params.id as string))],
					})
				)
				.optional(),
			is_active: z.boolean().optional(),
			// The department heads (HODs); omit to keep the current ones, [] to remove them all.
			head_ids: z
				.array(z.uuidv7().check(exists({ table: users, column: users.id })))
				.check(distinct({ message: this.context.i18n.t('validation.array.distinct') }))
				.optional(),
		})
	}
}
