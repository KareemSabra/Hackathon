import { z } from 'zod/v4'

import type { ValidatorContext } from '@/core/validator/types/ValidatorContext'
import { userRegexPatterns } from '@/features/users/constants/userRegexPatterns'

export default class AuthenticationValidator {
	constructor(protected context: ValidatorContext) {}

	login() {
		return z.object({
			identifier: z
				.string()
				.trim()
				.min(4, { message: this.context.i18n.t('auth.Validation.Identifier_Required_Error') }),
			password: z
				.string()
				.min(8, { message: this.context.i18n.t('users.Validation.Password_Min_Length_Error') })
				.max(64, {
					message: this.context.i18n.t('users.Validation.Password_Max_Length_Error'),
				})
				.regex(userRegexPatterns.password, {
					message: this.context.i18n.t('users.Validation.Password_Regex_Error'),
				}),
			remember_me: z.boolean().optional(),
		})
	}

	forgotPassword() {
		return z.object({
			identifier: z.email({
				message: this.context.i18n.t('users.Validation.Email_Invalid_Error'),
			}),
		})
	}

	resendForgotPasswordVerificationCode() {
		return z.object({
			identifier: z.email({
				message: this.context.i18n.t('users.Validation.Email_Invalid_Error'),
			}),
		})
	}

	verifyForgotPassword() {
		return z.object({
			verification_code: z.string().length(6, {
				message: this.context.i18n.t('auth.Validation.Verification_Code_Length_Error'),
			}),
		})
	}

	resetPassword() {
		return z.object({
			verification_code: z.string().length(6, {
				message: this.context.i18n.t('auth.Validation.Verification_Code_Length_Error'),
			}),
			new_password: z
				.string()
				.min(8, { message: this.context.i18n.t('users.Validation.Password_Min_Length_Error') })
				.max(64, {
					message: this.context.i18n.t('users.Validation.Password_Max_Length_Error'),
				})
				.regex(userRegexPatterns.password, {
					message: this.context.i18n.t('users.Validation.Password_Regex_Error'),
				}),
		})
	}

	verify() {
		return z.object({
			verification_code: z.string().length(6, {
				message: this.context.i18n.t('auth.Validation.Verification_Code_Length_Error'),
			}),
		})
	}
}
