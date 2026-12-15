import { z } from 'zod/v4'

import { portalConfig } from '../../constants/portalConfig'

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

	// Portal sign up: department + company email
	register() {
		return z.object({
			department_id: z.uuid({
				message: this.context.i18n.t('auth.Validation.Department_Required_Error'),
			}),
			email: z
				.string()
				.trim()
				.toLowerCase()
				.pipe(z.email({ message: this.context.i18n.t('users.Validation.Email_Invalid_Error') }))
				.refine((email) => email.endsWith(portalConfig.emailDomain), {
					message: this.context.i18n.t('auth.Validation.Email_Domain_Error', {
						domain: portalConfig.emailDomain,
					}),
				}),
		})
	}

	// Verification link check (before showing the create password form)
	verifyLink() {
		return z.object({
			token: z
				.string()
				.trim()
				.min(1, { message: this.context.i18n.t('auth.Validation.Verification_Token_Required_Error') }),
		})
	}

	// Create password from the verification link
	setPassword() {
		return z
			.object({
				token: z
					.string()
					.trim()
					.min(1, { message: this.context.i18n.t('auth.Validation.Verification_Token_Required_Error') }),
				password: z
					.string()
					.min(8, { message: this.context.i18n.t('users.Validation.Password_Min_Length_Error') })
					.max(64, { message: this.context.i18n.t('users.Validation.Password_Max_Length_Error') })
					.regex(userRegexPatterns.password, {
						message: this.context.i18n.t('users.Validation.Password_Regex_Error'),
					}),
				password_confirmation: z.string(),
			})
			.refine((data) => data.password === data.password_confirmation, {
				path: ['password_confirmation'],
				message: this.context.i18n.t('auth.Validation.Password_Confirmation_Mismatch_Error'),
			})
	}

	// Reset password: company email that receives the reset link
	// (the new password is then sent with `setPassword`, the same rules as the sign-up)
	forgotPassword() {
		return z.object({
			email: z
				.string()
				.trim()
				.toLowerCase()
				.pipe(z.email({ message: this.context.i18n.t('users.Validation.Email_Invalid_Error') })),
		})
	}
}
