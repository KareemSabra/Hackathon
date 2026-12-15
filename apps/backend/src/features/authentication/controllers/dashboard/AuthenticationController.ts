import { eq } from 'drizzle-orm'
import { DateTime } from 'luxon'

import AuthenticationValidator from '../../validators/dashboard/AuthenticationValidator'

import { authConfig } from '@/config/authConfig'
import BadRequestException from '@/core/exceptions/classes/BadRequestException'
import type { HTTPContext } from '@/core/http/types/HTTPContext'
import Users from '@/features/users/repositories/Users'
import { users } from '@/features/users/schemas/users'
import UsersSerializer from '@/features/users/serializers/dashboard/UsersSerializer'
import { VerificationCodePurpose } from '@/features/verificationCodes/enums/VerificationCodePurpose'
import VerificationCodes from '@/features/verificationCodes/repositories/VerificationCodes'
import { verificationCodes } from '@/features/verificationCodes/schemas/verificationCodes'
import VerificationCodesService from '@/features/verificationCodes/services/VerificationCodesService'
import EmailService from '@/services/EmailService'

export default class AuthenticationController {
	// ----------------------------------------------------------------------------------------------------
	// MARK: Login
	// ----------------------------------------------------------------------------------------------------
	public static async login({ response, validator, serializer, authUser }: HTTPContext) {
		const body = await validator.validateBody(AuthenticationValidator, 'login')

		const { user, token } = await authUser.login(body.identifier, body.password, {
			columns: [users.phone, users.username, users.email],
			rememberMe: body.remember_me,
		})

		return response.ok({
			user: await serializer.serializeOne(UsersSerializer, 'full', user),
			token,
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Check Authentication
	// ----------------------------------------------------------------------------------------------------
	public static async check({ response, authUser }: HTTPContext) {
		const isAuthenticated = await authUser.isAuthenticated

		return response.ok({
			is_authenticated: isAuthenticated,
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Refresh Token
	// ----------------------------------------------------------------------------------------------------
	public static async refreshToken({ response, authUser }: HTTPContext) {
		const token = await authUser.refreshToken()

		return response.ok({
			token,
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Logout
	// ----------------------------------------------------------------------------------------------------
	public static async logout({ response, authUser, i18n }: HTTPContext) {
		await authUser.revoke()

		return response.ok({
			message: i18n.t('auth.Logged_Out_Successfully_Message'),
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Forgot Password
	// ----------------------------------------------------------------------------------------------------
	public static async forgotPassword({ response, validator, i18n, env }: HTTPContext) {
		const body = await validator.validateBody(AuthenticationValidator, 'forgotPassword')

		const user = await Users.findByAny(authConfig.users.resetPasswordColumns, body.identifier)

		if (!user) {
			throw new BadRequestException({
				message: i18n.t('auth.Forgot_Password_Account_Not_Exist'),
				error: undefined,
			})
		}

		if (!user.isActive) {
			throw new BadRequestException({
				message: i18n.t('auth.User_Deactivated_Message'),
				error: undefined,
			})
		}

		const verificationCode = await VerificationCodesService.generate()
		const hashedVerificationCode = Bun.hash(verificationCode).toString()

		await VerificationCodes.create({
			userId: user.id,
			code: hashedVerificationCode,
			purpose: VerificationCodePurpose.ForgotPassword,
			expiresAt: DateTime.now().plus({ minutes: 5 }).toJSDate(),
		})

		await EmailService.sendEmail({
			from: env.variables.SENDER_EMAIL,
			senderName: env.variables.SENDER_NAME,
			to: user.email,
			receiverName: user.fullName,
			subject: i18n.t('auth.Email.Forgot_Password_Subject'),
			content: i18n.t('auth.Email.Forgot_Password_Content', {
				verificationCode,
			}),
		})

		return response.ok({
			message: i18n.t('auth.Forgot_Password_Success_Message'),
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Verify Forgot Password
	// ----------------------------------------------------------------------------------------------------
	public static async verifyForgotPassword({ response, validator, i18n }: HTTPContext) {
		const body = await validator.validateBody(AuthenticationValidator, 'verifyForgotPassword')

		const hashedVerificationCode = Bun.hash(body.verification_code).toString()

		const verificationCode = await VerificationCodes.findBy(verificationCodes.code, hashedVerificationCode, {
			filters: [eq(verificationCodes.purpose, VerificationCodePurpose.ForgotPassword)],
		})

		if (!verificationCode) {
			throw new BadRequestException({
				message: i18n.t('auth.Invalid_Verification_Code'),
				error: undefined,
			})
		}

		if (verificationCode.isUsed) {
			throw new BadRequestException({
				message: i18n.t('auth.Verification_Code_Already_Used'),
				error: undefined,
			})
		}

		await VerificationCodes.update(verificationCode.id, {
			isUsed: true,
			usedAt: DateTime.now().toJSDate(),
		})

		return response.ok({
			message: i18n.t('auth.Verification_Code_Verified_Successfully'),
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Reset Password
	// ----------------------------------------------------------------------------------------------------
	public static async resetPassword({ response, validator, i18n }: HTTPContext) {
		const body = await validator.validateBody(AuthenticationValidator, 'resetPassword')

		const hashedVerificationCode = Bun.hash(body.verification_code).toString()

		const verificationCode = await VerificationCodes.findBy(verificationCodes.code, hashedVerificationCode)

		if (!verificationCode) {
			throw new BadRequestException({
				message: i18n.t('auth.Invalid_Verification_Code'),
				error: undefined,
			})
		}

		const user = await Users.findBy(users.id, verificationCode.userId)

		if (!user) {
			throw new BadRequestException({
				message: i18n.t('auth.Admin_Not_Found'),
				error: undefined,
			})
		}

		const hashedNewPassword = await Bun.password.hash(body.new_password)

		await Users.update(user.id, {
			password: hashedNewPassword,
		})

		return response.ok({
			message: i18n.t('auth.Password_Reset_Success_Message'),
		})
	}
}
