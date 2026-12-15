import { eq } from 'drizzle-orm'
import { DateTime } from 'luxon'

import { portalConfig } from '../../constants/portalConfig'
import AuthenticationService from '../../services/AuthenticationService'
import AuthenticationValidator from '../../validators/dashboard/AuthenticationValidator'

import { authConfig } from '@/config/authConfig'
import BadRequestException from '@/core/exceptions/classes/BadRequestException'
import type { HTTPContext } from '@/core/http/types/HTTPContext'
import Departments from '@/features/departments/repositories/Departments'
import { departments } from '@/features/departments/schemas/departments'
import DepartmentsSerializer from '@/features/departments/serializers/dashboard/DepartmentsSerializer'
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
	// MARK: Register (select department + company email, then receive a verification link)
	// ----------------------------------------------------------------------------------------------------
	public static async register({ response, validator, i18n, env, logger }: HTTPContext) {
		const body = await validator.validateBody(AuthenticationValidator, 'register')

		const department = await Departments.findBy(departments.id, body.department_id, {
			filters: [eq(departments.isActive, true)],
		})

		if (!department) {
			throw new BadRequestException({
				message: i18n.t('auth.Invalid_Department_Message'),
				error: undefined,
			})
		}

		let user = await Users.findBy(users.email, body.email)

		if (user) {
			if (user.verifiedAt && user.password) {
				throw new BadRequestException({
					message: i18n.t('auth.Already_Registered_Message'),
					error: undefined,
				})
			}

			if (!user.isActive) {
				throw new BadRequestException({
					message: i18n.t('auth.User_Deactivated_Message'),
					error: undefined,
				})
			}

			await AuthenticationService.assertCanSendVerificationLink(user, i18n)

			// Pending user signing up again (e.g. link lost or expired): refresh the department and resend the link
			user = await Users.update(user.id, { departmentId: department.id })
		} else {
			user = await Users.create({
				fullName: AuthenticationService.fullNameFromEmail(body.email),
				email: body.email,
				departmentId: department.id,
			})
		}

		const verificationLink = await AuthenticationService.createVerificationLink(user, env.variables.FRONTEND_URL)

		if (!env.isProduction) {
			// Makes local development possible without a configured email provider
			logger.info(`Verification link for ${user.email}: ${verificationLink}`)
		}

		await EmailService.sendEmail({
			from: env.variables.SENDER_EMAIL,
			senderName: env.variables.SENDER_NAME,
			to: user.email,
			receiverName: user.fullName,
			subject: i18n.t('auth.Email.Account_Verification_Link_Subject'),
			content: i18n.t('auth.Email.Account_Verification_Link_Content', {
				name: user.fullName,
				verificationLink,
				hours: portalConfig.verificationLinkTTLHours,
			}),
		})

		return response.ok({
			message: i18n.t('auth.Registration_Link_Sent_Message'),
			email: user.email,
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Verify Link (checks the link before showing the create password form)
	// ----------------------------------------------------------------------------------------------------
	public static async verifyLink({ response, validator, serializer, i18n }: HTTPContext) {
		const body = await validator.validateBody(AuthenticationValidator, 'verifyLink')

		const { user } = await AuthenticationService.resolveVerificationToken(body.token, i18n)

		return response.ok({
			message: i18n.t('auth.Verification_Link_Valid_Message'),
			email: user.email,
			department: await serializer.serializeOne(DepartmentsSerializer, 'summary', user.department ?? null),
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Set Password (creates the password from the verification link and logs the user in)
	// ----------------------------------------------------------------------------------------------------
	public static async setPassword({ response, validator, serializer, authUser, i18n }: HTTPContext) {
		const body = await validator.validateBody(AuthenticationValidator, 'setPassword')

		const { verificationCode, user } = await AuthenticationService.resolveVerificationToken(body.token, i18n)

		const now = DateTime.now().toJSDate()

		const updatedUser = await Users.update(user.id, {
			password: await Bun.password.hash(body.password),
			verifiedAt: now,
		})

		await VerificationCodes.update(verificationCode.id, {
			isUsed: true,
			usedAt: now,
		})

		const token = await authUser.passwordlessAuth(updatedUser)

		return response.ok({
			message: i18n.t('auth.Password_Created_Success_Message'),
			user: await serializer.serializeOne(UsersSerializer, 'full', updatedUser),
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
