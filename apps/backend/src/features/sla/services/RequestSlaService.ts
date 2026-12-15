import { and, asc, eq, isNull } from 'drizzle-orm'

import { SlaClockOutcome } from '../enums/SlaClockOutcome'
import { SlaStage } from '../enums/SlaStage'
import { requestSlaClocks } from '../schemas/requestSlaClocks'
import type { PlainRequestSlaClock } from '../types/PlainRequestSlaClock'
import type { SlaConfig } from '../types/SlaConfig'

import SlaConfigService, { targetKey } from './SlaConfigService'

import database from '@/core/database'
import type { BusinessImpact } from '@/features/requests/enums/BusinessImpact'
import { RequestStatus, techStatuses } from '@/features/requests/enums/RequestStatus'
import { requests } from '@/features/requests/schemas/requests'
import { requestStatusHistory } from '@/features/requestStatusHistory/schemas/requestStatusHistory'

type SlaRequest = { id: string; businessImpact: BusinessImpact | null }

/**
 * Keeps the SLA clocks in step with the status history. Every transition goes through `onTransition`:
 * - HOD decision runs while the request is in `pending_hod_approval`, tech review in `pending_tech_review` and
 *   assessment in `under_assessment`. A clock ends when the request leaves the status (any outcome is a response).
 * - Delivery starts when a request enters the technology statuses and ends when it is `released`. It pauses in
 *   `pending_uat` (the requester owns that time) and is cancelled when the request is declined.
 * - Every time a request enters a stage a new attempt starts, earlier attempts stay for the history.
 *
 * Plain database access on purpose: seeders and jobs use this too and cannot load the repositories.
 */
export default class RequestSlaService {
	// ----------------------------------------------------------------------------------------------------
	// MARK: Clock operations
	// ----------------------------------------------------------------------------------------------------
	private static async open(request: SlaRequest, stage: SlaStage, at: Date, config: SlaConfig) {
		const target = config.targets.get(targetKey(stage, request.businessImpact)) ?? 0
		const attempts = await database
			.select({ id: requestSlaClocks.id })
			.from(requestSlaClocks)
			.where(and(eq(requestSlaClocks.requestId, request.id), eq(requestSlaClocks.stage, stage)))

		const riskMinutes = Math.round((target * config.settings.atRiskPercent) / 100)

		const [clock] = await database
			.insert(requestSlaClocks)
			.values({
				requestId: request.id,
				stage,
				attempt: attempts.length + 1,
				startedAt: at,
				targetMinutes: target,
				riskAt: config.calendar.addBusinessMinutes(at, riskMinutes),
				dueAt: config.calendar.addBusinessMinutes(at, target),
			})
			.returning()

		return clock
	}

	private static async pause(clock: PlainRequestSlaClock, at: Date) {
		if (clock.pausedAt) return

		await database
			.update(requestSlaClocks)
			.set({ pausedAt: at, updatedAt: new Date() })
			.where(eq(requestSlaClocks.id, clock.id))
	}

	/** Gives the paused working time back: the deadlines move forward by what was spent waiting. */
	private static async resume(clock: PlainRequestSlaClock, at: Date, config: SlaConfig) {
		if (!clock.pausedAt) return clock

		const paused = config.calendar.businessMinutesBetween(clock.pausedAt, at)
		const changes = {
			pausedAt: null,
			pausedMinutes: clock.pausedMinutes + paused,
			riskAt: config.calendar.addBusinessMinutes(clock.riskAt, paused),
			dueAt: config.calendar.addBusinessMinutes(clock.dueAt, paused),
			updatedAt: new Date(),
		}

		await database.update(requestSlaClocks).set(changes).where(eq(requestSlaClocks.id, clock.id))

		return { ...clock, ...changes }
	}

	private static async close(clock: PlainRequestSlaClock, at: Date, config: SlaConfig, cancelled = false) {
		const resumed = await this.resume(clock, at, config)
		const elapsed = Math.max(0, config.calendar.businessMinutesBetween(resumed.startedAt, at) - resumed.pausedMinutes)

		let outcome = elapsed <= resumed.targetMinutes ? SlaClockOutcome.Met : SlaClockOutcome.Breached
		if (cancelled) outcome = SlaClockOutcome.Cancelled

		await database
			.update(requestSlaClocks)
			.set({ endedAt: at, elapsedMinutes: elapsed, outcome, updatedAt: new Date() })
			.where(eq(requestSlaClocks.id, clock.id))
	}

	private static openClocks(requestId: string) {
		return database
			.select()
			.from(requestSlaClocks)
			.where(
				and(
					eq(requestSlaClocks.requestId, requestId),
					eq(requestSlaClocks.outcome, SlaClockOutcome.Open),
					isNull(requestSlaClocks.deletedAt)
				)
			)
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Transitions
	// ----------------------------------------------------------------------------------------------------
	/** Updates the clocks of a request that just moved from `from` to `to` (`from` is null on submission). */
	static async onTransition(
		request: SlaRequest,
		from: RequestStatus | null,
		to: RequestStatus,
		at: Date = new Date(),
		config?: SlaConfig
	): Promise<void> {
		const settings = config ?? (await SlaConfigService.load())
		const open = new Map((await this.openClocks(request.id)).map((clock) => [clock.stage, clock]))

		// The clocks of the status the request is leaving
		const leaving: [RequestStatus, SlaStage][] = [
			[RequestStatus.PendingHodApproval, SlaStage.HodDecision],
			[RequestStatus.PendingTechReview, SlaStage.TechReview],
			[RequestStatus.UnderAssessment, SlaStage.Assessment],
		]

		for (const [status, stage] of leaving) {
			const clock = open.get(stage)

			if (from === status && clock) {
				await this.close(clock, at, settings)
				open.delete(stage)
			}
		}

		// Delivery ends with the release, or is cancelled when the request is declined
		let delivery = open.get(SlaStage.Delivery)

		if (delivery && (to === RequestStatus.Released || to === RequestStatus.DeclinedDeferred)) {
			await this.close(delivery, at, settings, to === RequestStatus.DeclinedDeferred)
			delivery = undefined
		}

		if (delivery && from === RequestStatus.PendingUat) {
			delivery = (await this.resume(delivery, at, settings)) as PlainRequestSlaClock
		}

		// The clocks of the status the request is entering
		const entering: [RequestStatus, SlaStage][] = [
			[RequestStatus.PendingHodApproval, SlaStage.HodDecision],
			[RequestStatus.PendingTechReview, SlaStage.TechReview],
			[RequestStatus.UnderAssessment, SlaStage.Assessment],
		]

		for (const [status, stage] of entering) {
			if (to === status && !open.has(stage)) await this.open(request, stage, at, settings)
		}

		if (!delivery && techStatuses.includes(to) && to !== RequestStatus.Released) {
			delivery = await this.open(request, SlaStage.Delivery, at, settings)
		}

		if (delivery && to === RequestStatus.PendingUat) await this.pause(delivery, at)
	}

	/** Same as `onTransition` for a request that is loaded from the database by id. */
	static async onTransitionById(requestId: string, from: RequestStatus | null, to: RequestStatus, at: Date = new Date()) {
		const [request] = await database
			.select({ id: requests.id, businessImpact: requests.businessImpact })
			.from(requests)
			.where(eq(requests.id, requestId))
			.limit(1)

		if (request) await this.onTransition(request, from, to, at)
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Rebuild (backfill and demo data)
	// ----------------------------------------------------------------------------------------------------
	/** Throws the clocks away and replays the status history with its original timestamps. */
	static async rebuild(request: SlaRequest, config?: SlaConfig): Promise<void> {
		const settings = config ?? (await SlaConfigService.load())

		const history = await database
			.select()
			.from(requestStatusHistory)
			.where(and(eq(requestStatusHistory.requestId, request.id), isNull(requestStatusHistory.deletedAt)))
			.orderBy(asc(requestStatusHistory.createdAt))

		await database.delete(requestSlaClocks).where(eq(requestSlaClocks.requestId, request.id))

		for (const entry of history) {
			await this.onTransition(request, entry.fromStatus, entry.toStatus, entry.createdAt, settings)
		}
	}

	/** Rebuilds the clocks of every submitted request. Safe to run any number of times. */
	static async rebuildAll(): Promise<number> {
		const config = await SlaConfigService.load()
		const submitted = await database
			.select({ id: requests.id, businessImpact: requests.businessImpact })
			.from(requests)
			.where(and(eq(requests.isDraft, false), isNull(requests.deletedAt)))

		for (const request of submitted) await this.rebuild(request, config)

		return submitted.length
	}
}
