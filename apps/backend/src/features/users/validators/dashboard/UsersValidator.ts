import { camelCase } from 'change-case'
import { eq, isNull, not } from 'drizzle-orm'
import { z } from 'zod/v4'

import { userRegexPatterns } from '../../constants/userRegexPatterns'
import { userColumns, users } from '../../schemas/users'
import type { PlainUser } from '../../types/PlainUser'

import { OrderBy } from '@/core/database/enums/OrderBy'
import Utilities from '@/core/utilities'
import { exists, distinct, unique } from '@/core/validator/rules'
import type { ValidatorContext } from '@/core/validator/types/ValidatorContext'
import { Gender } from '@/enums/Gender'
import { attachments } from '@/features/attachments/schemas/attachments'
import { departments } from '@/features/departments/schemas/departments'
import { roles } from '@/features/roles/schemas/roles'

export default class UsersValidator {
	constructor(protected context: ValidatorContext) {}

	list() {
		return z.object({
			sort_by: z
				.string()
				.toLowerCase()
				.transform((value) => camelCase(value) as keyof PlainUser)
				.refine((value) => userColumns.includes(value))
				.optional(),
			order_by: z.enum(OrderBy).optional(),
			page: z.preprocess((val) => Number(val), z.number().int().positive()).optional(),
			per_page: z.preprocess((val) => Number(val), z.number().int().positive().min(1)).optional(),
			search: z.string().min(1).max(255).optional(),
			role_ids: z
				.string()
				.transform((val) => val.split(','))
				.refine((ids) => ids.every((id) => z.uuidv7().safeParse(id).success))
				.optional(),
			is_verified: z.preprocess((val) => Utilities.boolean(val), z.boolean()).optional(),
			is_active: z.preprocess((val) => Utilities.boolean(val), z.boolean()).optional(),
			from_date: z.iso.datetime().optional(),
			to_date: z.iso.datetime().optional(),
		})
	}

	show() {
		return z.object({
			id: z.uuidv7(),
		})
	}

	async create() {
		return z.object({
			full_name: z
				.string()
				.min(2, { message: this.context.i18n.t('users.Validation.Full_Name_Min_Length_Error') })
				.max(100, { message: this.context.i18n.t('users.Validation.Full_Name_Max_Length_Error') }),
			email: z
				.string()
				.email({ message: this.context.i18n.t('users.Validation.Email_Invalid_Error') })
				.min(6, { message: this.context.i18n.t('users.Validation.Email_Min_Length_Error') })
				.max(255, { message: this.context.i18n.t('users.Validation.Email_Max_Length_Error') })
				.check(unique({ table: users, column: users.email })),
			username: z
				.string()
				.min(4, { message: this.context.i18n.t('users.Validation.Username_Min_Length_Error') })
				.max(40, { message: this.context.i18n.t('users.Validation.Username_Max_Length_Error') })
				.regex(userRegexPatterns.username, {
					message: this.context.i18n.t('users.Validation.Username_Invalid_Error'),
				})
				.check(unique({ table: users, column: users.username })),
			phone: z
				.string()
				.regex(userRegexPatterns.phoneWithCountryCode, {
					message: this.context.i18n.t('users.Validation.Phone_Invalid_Error'),
				})
				.check(
					unique({
						table: users,
						column: users.phone,
					})
				),
			password: z
				.string()
				.min(8, { message: this.context.i18n.t('users.Validation.Password_Min_Length_Error') })
				.max(32, {
					message: this.context.i18n.t('users.Validation.Password_Max_Length_Error'),
				}),
			is_active: z.boolean().optional(),
			role_id: z.uuidv7().check(
				exists({
					table: roles,
					column: roles.id,
				})
			),
			avatar_id: z
				.uuidv7()
				.check(
					exists({
						table: attachments,
						column: attachments.id,
						// filters: [eq(attachments.organizationId, organizationId)],
					})
				)
				.optional(),
			job_title: z
				.string()
				.min(1, { message: this.context.i18n.t('users.Validation.Job_Title_Min_Length_Error') })
				.max(100, { message: this.context.i18n.t('users.Validation.Job_Title_Max_Length_Error') })
				.nullish(),
			attachment_ids: z
				.array(
					z
						.string()
						.uuidv7()
						.check(
							exists({
								table: attachments,
								column: attachments.id,
								filters: [
									// eq(attachments.organizationId, organizationId),
									isNull(attachments.referenceId),
								],
							})
						)
				)
				.check(
					distinct({
						message: this.context.i18n.t('validation.array.distinct'),
					})
				)
				.optional(),
			gender: z.enum(Gender, {
				message: this.context.i18n.t('users.Validation.Gender_Invalid_Error'),
			}),
			head_department_ids: z
				.array(z.uuidv7().check(exists({ table: departments, column: departments.id })))
				.check(distinct({ message: this.context.i18n.t('validation.array.distinct') }))
				.optional(),
		})
	}

	async update() {
		return z.object({
			full_name: z
				.string()
				.min(2, { message: this.context.i18n.t('users.Validation.Full_Name_Min_Length_Error') })
				.max(100, { message: this.context.i18n.t('users.Validation.Full_Name_Max_Length_Error') })
				.optional(),
			email: z
				.string()
				.email({ message: this.context.i18n.t('users.Validation.Email_Invalid_Error') })
				.min(6, { message: this.context.i18n.t('users.Validation.Email_Min_Length_Error') })
				.max(255, { message: this.context.i18n.t('users.Validation.Email_Max_Length_Error') })
				.check(
					unique({
						table: users,
						column: users.email,
						filters: [not(eq(users.id, this.context.params.id as string))],
					})
				)
				.optional(),
			username: z
				.string()
				.min(4, { message: this.context.i18n.t('users.Validation.Username_Min_Length_Error') })
				.max(40, { message: this.context.i18n.t('users.Validation.Username_Max_Length_Error') })
				.regex(userRegexPatterns.username, {
					message: this.context.i18n.t('users.Validation.Username_Invalid_Error'),
				})
				.check(
					unique({
						table: users,
						column: users.username,
						filters: [not(eq(users.id, this.context.params.id as string))],
					})
				)
				.optional(),
			phone: z
				.string()
				.regex(userRegexPatterns.phoneWithCountryCode, {
					message: this.context.i18n.t('users.Validation.Phone_Invalid_Error'),
				})
				.check(
					unique({
						table: users,
						column: users.phone,
						filters: [not(eq(users.id, this.context.params.id as string))],
					})
				)
				.optional(),
			password: z
				.string()
				.min(8, { message: this.context.i18n.t('users.Validation.Password_Min_Length_Error') })
				.max(32, {
					message: this.context.i18n.t('users.Validation.Password_Max_Length_Error'),
				})
				.nullish(),
			is_active: z.boolean().optional(),
			role_id: z
				.uuidv7()
				.check(
					exists({
						table: roles,
						column: roles.id,
					})
				)
				.optional(),
			avatar_id: z
				.uuidv7()
				.check(
					exists({
						table: attachments,
						column: attachments.id,
						// filters: [eq(attachments.organizationId, organizationId)],
					})
				)
				.optional(),
			job_title: z
				.string()
				.min(1, { message: this.context.i18n.t('users.Validation.Job_Title_Min_Length_Error') })
				.max(100, { message: this.context.i18n.t('users.Validation.Job_Title_Max_Length_Error') })
				.nullish(),
			attachment_ids: z
				.array(
					z
						.string()
						.uuidv7()
						.check(
							exists({
								table: attachments,
								column: attachments.id,
								// filters: [eq(attachments.organizationId, organizationId)],
							})
						)
				)
				.check(distinct({ message: this.context.i18n.t('validation.array.distinct') }))
				.optional(),
			gender: z
				.enum(Gender, {
					message: this.context.i18n.t('users.Validation.Gender_Invalid_Error'),
				})
				.optional(),
			head_department_ids: z
				.array(z.uuidv7().check(exists({ table: departments, column: departments.id })))
				.check(distinct({ message: this.context.i18n.t('validation.array.distinct') }))
				.optional(),
		})
	}
}
