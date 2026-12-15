import { and, eq, isNull, lte, gt, or } from 'drizzle-orm'
import { DateTime } from 'luxon'

import { SlaClockOutcome } from '../enums/SlaClockOutcome'
import { SlaStage } from '../enums/SlaStage'
import { requestSlaClocks } from '../schemas/requestSlaClocks'
import type { PlainRequestSlaClock } from '../types/PlainRequestSlaClock'
import type { SlaConfig } from '../types/SlaConfig'

import SlaConfigService from './SlaConfigService'

import { i18nConfig } from '@/config/i18nConfig'
import database from '@/core/database'
import { env } from '@/core/env'
import I18N from '@/core/i18n'
import { logger } from '@/core/logger'
import { requests } from '@/features/requests/schemas/requests'
import { users } from '@/features/users/schemas/users'
import EmailService from '@/services/EmailService'

type Recipient = { email: string; fullName: string }
type Kind = 'At_Risk' | 'Breached'

/**
 * Warns the owner of a response time when it is about to be missed and again when it was. Run by the cron job, every
 * clock gets at most one warning and one breach email (claimed in the database first, so two instances never double send).
 * Plain database access on purpose: it runs outside of an HTTP request.
 */
export default class SlaNotificationsService {
	private static i18n() {
		return new I18N({
			currentLocale: i18nConfig.fallbackLocale,
			supportedLocales: i18nConfig.supportedLocales,
			localesDir: `${process.cwd()}/src/locales`,
			showLogs: i18nConfig.showLogs,
		})
	}

	/** Who has to act on the stage: the request's HOD, or the technology people. */
	private static async recipients(stage: SlaStage, approvingHodId: string | null): Promise<Recipient[]> {
		const active = eq(users.isActive, true)

		if (stage === SlaStage.HodDecision) {
			if (!approvingHodId) return []

			return database
				.select({ email: users.email, fullName: users.fullName })
				.from(users)
				.where(and(eq(users.id, approvingHodId), active, isNull(users.deletedAt)))
		}

		const isTechHead = eq(users.isTechHead, true)

		return database
			.select({ email: users.email, fullName: users.fullName })
			.from(users)
			.where(
				and(
					active,
					isNull(users.deletedAt),
					stage === SlaStage.TechReview ? isTechHead : or(isTechHead, eq(users.isTech, true))
				)
			)
	}

	/** Marks the clock as notified. Only the caller that wins the update sends the email. */
	private static async claim(clock: PlainRequestSlaClock, kind: Kind): Promise<boolean> {
		const column = kind === 'At_Risk' ? requestSlaClocks.warnedAt : requestSlaClocks.breachNotifiedAt
		const field = kind === 'At_Risk' ? 'warnedAt' : 'breachNotifiedAt'

		const claimed = await database
			.update(requestSlaClocks)
			.set({
				[field]: new Date(),
				// A breach that was never warned about is not warned about afterwards
				...(kind === 'Breached' && !clock.warnedAt ? { warnedAt: new Date() } : {}),
			})
			.where(and(eq(requestSlaClocks.id, clock.id), isNull(column), eq(requestSlaClocks.outcome, SlaClockOutcome.Open)))
			.returning({ id: requestSlaClocks.id })

		return claimed.length > 0
	}

	private static async send(
		clock: PlainRequestSlaClock,
		request: { id: string; code: string | null; title: string | null; approvingHodId: string | null },
		kind: Kind,
		config: SlaConfig
	) {
		if (!(await this.claim(clock, kind))) return

		const i18n = this.i18n()
		const due = DateTime.fromJSDate(clock.dueAt, { zone: config.settings.timeZone }).toFormat('ccc d LLL yyyy, HH:mm')

		for (const recipient of await this.recipients(clock.stage, request.approvingHodId)) {
			const params = {
				name: recipient.fullName,
				code: request.code ?? '',
				title: request.title ?? '',
				stage: i18n.t(`enums.sla_stage.${clock.stage}`),
				due,
				timeZone: config.settings.timeZone,
				link: `${env.variables.FRONTEND_URL}/requests/${request.id}`,
			}

			try {
				await EmailService.sendEmail({
					to: recipient.email,
					receiverName: recipient.fullName,
					subject: i18n.t(`sla.Email.${kind}_Subject`, params),
					content: i18n.t(`sla.Email.${kind}_Content`, params),
				})
			} catch (error) {
				logger.error(`Failed to email ${recipient.email} about the SLA of request ${request.code ?? request.id}`, error)
			}
		}
	}

	/**
	 * Off on a local machine unless `SLA_NOTIFICATIONS=on`: demo data is full of overdue clocks and the seeded users
	 * have real looking addresses, so a developer's server must never email them by accident.
	 */
	static get enabled(): boolean {
		if (process.env.SLA_NOTIFICATIONS) return process.env.SLA_NOTIFICATIONS === 'on'

		return process.env.APP_ENV !== 'localhost'
	}

	/** Emails the owners of running clocks that reached the at-risk point or the deadline since the last run. */
	static async run(now: Date = new Date()): Promise<void> {
		if (!this.enabled) return

		const config = await SlaConfigService.load()
		const running = and(
			eq(requestSlaClocks.outcome, SlaClockOutcome.Open),
			isNull(requestSlaClocks.pausedAt),
			isNull(requestSlaClocks.deletedAt)
		)

		const due = await database
			.select({ clock: requestSlaClocks, request: requests })
			.from(requestSlaClocks)
			.innerJoin(requests, eq(requests.id, requestSlaClocks.requestId))
			.where(
				and(
					running,
					isNull(requests.deletedAt),
					or(
						and(lte(requestSlaClocks.dueAt, now), isNull(requestSlaClocks.breachNotifiedAt)),
						and(lte(requestSlaClocks.riskAt, now), gt(requestSlaClocks.dueAt, now), isNull(requestSlaClocks.warnedAt))
					)
				)
			)

		for (const { clock, request } of due) {
			try {
				await this.send(clock, request, clock.dueAt <= now ? 'Breached' : 'At_Risk', config)
			} catch (error) {
				logger.error(`Failed to process the SLA notification of request ${request.code ?? request.id}`, error)
			}
		}
	}
}
