import { and, desc, eq } from 'drizzle-orm'
import { DateTime } from 'luxon'

import { createHash, randomBytes } from 'node:crypto'

import { portalConfig } from '../constants/portalConfig'

import database from '@/core/database'
import type Environment from '@/core/env'
import BadRequestException from '@/core/exceptions/classes/BadRequestException'
import type I18N from '@/core/i18n'
import type Logger from '@/core/logger'
import Users from '@/features/users/repositories/Users'
import { users } from '@/features/users/schemas/users'
import type { User } from '@/features/users/types/User'
import { VerificationCodePurpose } from '@/features/verificationCodes/enums/VerificationCodePurpose'
import VerificationCodes from '@/features/verificationCodes/repositories/VerificationCodes'
import { verificationCodes } from '@/features/verificationCodes/schemas/verificationCodes'
import type { VerificationCode } from '@/features/verificationCodes/types/VerificationCode'
import EmailService from '@/services/EmailService'

type LinkPurpose = VerificationCodePurpose.Activation | VerificationCodePurpose.ForgotPassword

const linkSettings = {
	[VerificationCodePurpose.Activation]: {
		path: portalConfig.verifyPath,
		ttl: { hours: portalConfig.verificationLinkTTLHours },
	},
	[VerificationCodePurpose.ForgotPassword]: {
		path: portalConfig.resetPasswordPath,
		ttl: { minutes: portalConfig.resetPasswordLinkTTLMinutes },
	},
} as const

const linkMessages = {
	[VerificationCodePurpose.Activation]: {
		alreadySent: 'auth.Verification_Link_Already_Sent',
		invalid: 'auth.Invalid_Verification_Link',
		used: 'auth.Verification_Link_Already_Used',
		expired: 'auth.Verification_Link_Expired',
	},
	[VerificationCodePurpose.ForgotPassword]: {
		alreadySent: 'auth.Reset_Password_Link_Already_Sent',
		invalid: 'auth.Invalid_Reset_Password_Link',
		used: 'auth.Reset_Password_Link_Already_Used',
		expired: 'auth.Reset_Password_Link_Expired',
	},
} as const

export default class AuthenticationService {
	// ----------------------------------------------------------------------------------------------------
	// MARK: Helpers
	// ----------------------------------------------------------------------------------------------------
	private static hashToken(token: string): string {
		return createHash('sha256').update(token).digest('hex')
	}

	/**
	 * Builds a readable full name from the company email, e.g. `john.doe@yourparts.com` => `John Doe`.
	 * The user can change it later from the profile.
	 */
	public static fullNameFromEmail(email: string): string {
		const localPart = email.split('@')[0] ?? email

		return localPart
			.split(/[._-]+/)
			.filter(Boolean)
			.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
			.join(' ')
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Verification Links (account activation and password reset)
	// ----------------------------------------------------------------------------------------------------

	/**
	 * Throws when a link with this purpose was already issued for this user less than the cooldown ago.
	 */
	public static async assertCanSendVerificationLink(
		user: User,
		i18n: I18N,
		purpose: LinkPurpose = VerificationCodePurpose.Activation
	) {
		const [latest] = await database
			.select()
			.from(verificationCodes)
			.where(
				and(
					eq(verificationCodes.userId, user.id),
					eq(verificationCodes.purpose, purpose),
					eq(verificationCodes.isUsed, false)
				)
			)
			.orderBy(desc(verificationCodes.createdAt))
			.limit(1)

		if (!latest) return

		const secondsSinceLastLink = DateTime.now().diff(DateTime.fromJSDate(latest.createdAt), 'seconds').seconds

		if (secondsSinceLastLink < portalConfig.resendCooldownSeconds) {
			throw new BadRequestException({
				message: i18n.t(linkMessages[purpose].alreadySent),
				error: undefined,
			})
		}
	}

	/**
	 * Creates a single-use token for the user (invalidating the previous ones with the same purpose)
	 * and returns the frontend URL the user has to open to create / reset the password.
	 */
	public static async createVerificationLink(
		user: User,
		frontendUrl: string,
		purpose: LinkPurpose = VerificationCodePurpose.Activation
	): Promise<string> {
		await database
			.update(verificationCodes)
			.set({ isUsed: true, usedAt: new Date() })
			.where(
				and(
					eq(verificationCodes.userId, user.id),
					eq(verificationCodes.purpose, purpose),
					eq(verificationCodes.isUsed, false)
				)
			)

		const token = randomBytes(32).toString('hex')

		await VerificationCodes.create({
			userId: user.id,
			code: this.hashToken(token),
			purpose,
			expiresAt: DateTime.now().plus(linkSettings[purpose].ttl).toJSDate(),
		})

		const url = new URL(linkSettings[purpose].path, frontendUrl)
		url.searchParams.set('token', token)

		return url.toString()
	}

	/**
	 * Emails the user a single-use link to verify the email and create their password (the first sign in).
	 * `invited` uses the "an account was created for you" wording (users created from the dashboard).
	 */
	public static async sendActivationEmail({
		user,
		i18n,
		env,
		logger,
		invited = false,
	}: {
		user: User
		i18n: I18N
		env: Environment
		logger: Logger
		invited?: boolean
	}): Promise<void> {
		const verificationLink = await this.createVerificationLink(user, env.variables.FRONTEND_URL)

		if (!env.isProduction) {
			// Makes local development possible without a configured email provider
			logger.info(`Verification link for ${user.email}: ${verificationLink}`)
		}

		const keys = invited
			? { subject: 'auth.Email.Account_Invitation_Subject', content: 'auth.Email.Account_Invitation_Content' }
			: {
					subject: 'auth.Email.Account_Verification_Link_Subject',
					content: 'auth.Email.Account_Verification_Link_Content',
				}

		await EmailService.sendEmail({
			from: env.variables.SENDER_EMAIL,
			senderName: env.variables.SENDER_NAME,
			to: user.email,
			receiverName: user.fullName,
			subject: i18n.t(keys.subject),
			content: i18n.t(keys.content, {
				name: user.fullName,
				verificationLink,
				hours: portalConfig.verificationLinkTTLHours,
			}),
		})
	}

	/**
	 * Resolves a raw token from a link into its verification record and user.
	 * Throws a localized BadRequestException when the token is invalid, used or expired.
	 */
	public static async resolveVerificationToken(
		token: string,
		i18n: I18N,
		purpose: LinkPurpose = VerificationCodePurpose.Activation
	): Promise<{ verificationCode: VerificationCode; user: User }> {
		const messages = linkMessages[purpose]

		const verificationCode = await VerificationCodes.findBy(verificationCodes.code, this.hashToken(token), {
			filters: [eq(verificationCodes.purpose, purpose)],
		})

		if (!verificationCode) {
			throw new BadRequestException({ message: i18n.t(messages.invalid), error: undefined })
		}

		if (verificationCode.isUsed) {
			throw new BadRequestException({ message: i18n.t(messages.used), error: undefined })
		}

		if (verificationCode.expiresAt.getTime() < Date.now()) {
			throw new BadRequestException({ message: i18n.t(messages.expired), error: undefined })
		}

		const user = await Users.findBy(users.id, verificationCode.userId)

		if (!user || !user.isActive) {
			throw new BadRequestException({ message: i18n.t(messages.invalid), error: undefined })
		}

		return { verificationCode, user }
	}
}
