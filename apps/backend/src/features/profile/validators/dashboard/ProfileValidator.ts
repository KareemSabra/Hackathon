import { eq, not } from 'drizzle-orm'
import { z } from 'zod/v4'

import { exists, unique } from '@/core/validator/rules'
import type { ValidatorContext } from '@/core/validator/types/ValidatorContext'
import { attachments } from '@/features/attachments/schemas/attachments'
import { userRegexPatterns } from '@/features/users/constants/userRegexPatterns'
import { users } from '@/features/users/schemas/users'

export default class ProfileValidator {
	constructor(protected context: ValidatorContext) {}

	async update() {
		const userId = await this.context.authUser.userId

		return z.object({
			full_name: z.string().min(4).max(255).optional(),
			email: z
				.string()
				.email()
				.check(
					unique({
						table: users,
						column: users.email,
						filters: [not(eq(users.id, userId))],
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
						filters: [not(eq(users.id, userId))],
					})
				)
				.optional(),
			phone: z
				.string()
				.check(
					unique({
						table: users,
						column: users.phone,
						filters: [not(eq(users.id, userId))],
					})
				)
				.optional(),
			avatar_id: z
				.uuidv7()
				.check(
					exists({
						table: attachments,
						column: attachments.id,
					})
				)
				.optional(),
		})
	}

	changePassword() {
		return z.object({
			current_password: z
				.string()
				.min(8, { message: this.context.i18n.t('auth.Validation.Password_Min_Length_Error') })
				.max(64, {
					message: this.context.i18n.t('auth.Validation.Password_Max_Length_Error'),
				})
				.regex(/^(?=.*[A-Z])(?=.*\d)(?=.*[!"#$%&()*,.:<>?@^{|}])[\d!"#$%&()*,.:<>?@A-Z^a-z{|}]{8,}$/, {
					message: this.context.i18n.t('auth.Validation.Password_Regex_Error'),
				}),
			new_password: z
				.string()
				.min(8, { message: this.context.i18n.t('auth.Validation.Password_Min_Length_Error') })
				.max(64, {
					message: this.context.i18n.t('auth.Validation.Password_Max_Length_Error'),
				})
				.regex(/^(?=.*[A-Z])(?=.*\d)(?=.*[!"#$%&()*,.:<>?@^{|}])[\d!"#$%&()*,.:<>?@A-Z^a-z{|}]{8,}$/, {
					message: this.context.i18n.t('auth.Validation.Password_Regex_Error'),
				}),
		})
	}
}
