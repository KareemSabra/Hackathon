import { z } from 'zod/v4'

import { AccessLevel } from '../../enums/AccessLevel'

import { distinct, exists } from '@/core/validator/rules'
import type { ValidatorContext } from '@/core/validator/types/ValidatorContext'
import { departments } from '@/features/departments/schemas/departments'

export default class AccessValidator {
	constructor(protected context: ValidatorContext) {}

	user() {
		return z.object({
			id: z.uuidv7(),
		})
	}

	updateLevel() {
		return z
			.object({
				level: z.enum(AccessLevel, { message: this.context.i18n.t('access.Validation.Level_Invalid_Error') }),
				// Required for department heads; optional for super admins (kept as is when omitted); ignored for users.
				head_department_ids: z
					.array(z.uuidv7().check(exists({ table: departments, column: departments.id })))
					.check(distinct({ message: this.context.i18n.t('validation.array.distinct') }))
					.optional(),
			})
			.refine(
				(body) => body.level !== AccessLevel.DepartmentHead || (body.head_department_ids?.length ?? 0) > 0,
				{
					path: ['head_department_ids'],
					message: this.context.i18n.t('access.Validation.Head_Departments_Required_Error'),
				}
			)
	}
}
