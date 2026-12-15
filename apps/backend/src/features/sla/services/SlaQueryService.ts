import { and, asc, inArray, isNull, type SQL, sql } from 'drizzle-orm'

import { SlaClockOutcome } from '../enums/SlaClockOutcome'
import { SlaStage, technologySlaStages } from '../enums/SlaStage'
import { SlaStatus } from '../enums/SlaStatus'
import { requestSlaClocks } from '../schemas/requestSlaClocks'
import type { PlainRequestSlaClock } from '../types/PlainRequestSlaClock'

import { slaStatusOf, worstSlaStatus } from './slaStatus'

import database from '@/core/database'
import RequestsPolicy from '@/features/requests/policies/RequestsPolicy'
import { requests } from '@/features/requests/schemas/requests'
import type { RequestAccess } from '@/features/requests/types/RequestAccess'

type Pending = { resolve: (clocks: PlainRequestSlaClock[]) => void; reject: (error: unknown) => void }

/** What a card or row shows: the most urgent open clock of a request. */
export type SlaSummary = {
	status: SlaStatus
	stage: SlaStage
	dueAt: Date
	clock: PlainRequestSlaClock
}

export default class SlaQueryService {
	// ----------------------------------------------------------------------------------------------------
	// MARK: Visibility
	// ----------------------------------------------------------------------------------------------------
	/**
	 * Technology people (and full access roles) see every stage. Everyone else sees the HOD decision and the delivery,
	 * which matches the single "With Tech Team" status they see instead of the technology stages.
	 */
	static visibleStages(access: RequestAccess): SlaStage[] {
		if (RequestsPolicy.seesTechStatuses(access)) return Object.values(SlaStage)

		return Object.values(SlaStage).filter((stage) => !technologySlaStages.includes(stage) || stage === SlaStage.Delivery)
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Loading (batched, so a board of cards runs one query instead of one per card)
	// ----------------------------------------------------------------------------------------------------
	private static pending = new Map<string, Pending[]>()
	private static scheduled = false

	/** The clocks of a request, oldest first. Calls made in the same tick share one query. */
	static clocksOf(requestId: string): Promise<PlainRequestSlaClock[]> {
		return new Promise((resolve, reject) => {
			const waiting = this.pending.get(requestId) ?? []

			waiting.push({ resolve, reject })
			this.pending.set(requestId, waiting)

			if (!this.scheduled) {
				this.scheduled = true
				setTimeout(() => void this.flush(), 0)
			}
		})
	}

	private static async flush() {
		const batch = this.pending

		this.pending = new Map()
		this.scheduled = false

		try {
			const rows = await database
				.select()
				.from(requestSlaClocks)
				.where(and(inArray(requestSlaClocks.requestId, [...batch.keys()]), isNull(requestSlaClocks.deletedAt)))
				.orderBy(asc(requestSlaClocks.startedAt), asc(requestSlaClocks.attempt))

			for (const [requestId, waiting] of batch) {
				const clocks = rows.filter((row) => row.requestId === requestId)

				for (const item of waiting) item.resolve(clocks)
			}
		} catch (error) {
			for (const waiting of batch.values()) {
				for (const item of waiting) item.reject(error)
			}
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Summaries
	// ----------------------------------------------------------------------------------------------------
	/** The most urgent open clock the user may see (breached, then at risk, then the earliest deadline). */
	static summarize(
		clocks: PlainRequestSlaClock[],
		access: RequestAccess,
		now: Date = new Date()
	): SlaSummary | null {
		const visible = this.visibleStages(access)
		const open = clocks.filter((clock) => clock.outcome === SlaClockOutcome.Open && visible.includes(clock.stage))

		if (open.length === 0) return null

		const statuses = open.map((clock) => slaStatusOf(clock, now))
		const worst = worstSlaStatus(statuses)
		const candidates = open.filter((_, index) => statuses[index] === worst)
		const clock = [...candidates].sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime())[0]

		return { status: worst as SlaStatus, stage: clock.stage, dueAt: clock.dueAt, clock }
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Filters
	// ----------------------------------------------------------------------------------------------------
	/** Open clocks (running, not paused) of the stages the user may see, matching one SLA state. */
	private static openClock(stages: SlaStage[], condition: SQL): SQL {
		return sql`exists (
			select 1 from ${requestSlaClocks} c
			where c.request_id = ${requests.id}
				and c.deleted_at is null
				and c.outcome = ${SlaClockOutcome.Open}
				and c.stage in (${sql.join(stages.map((stage) => sql`${stage}`), sql`, `)})
				and ${condition}
		)`
	}

	/** `requests` rows with a clock in the given state, for the board and list filters. */
	static requestFilter(status: SlaStatus.OnTrack | SlaStatus.AtRisk | SlaStatus.Breached, access: RequestAccess): SQL {
		const stages = this.visibleStages(access)
		const running = sql`c.paused_at is null`

		if (status === SlaStatus.Breached) return this.openClock(stages, sql`${running} and c.due_at <= now()`)
		if (status === SlaStatus.AtRisk) {
			return this.openClock(stages, sql`${running} and c.risk_at <= now() and c.due_at > now()`)
		}

		return sql`${this.openClock(stages, sql`${running} and c.risk_at > now()`)}
			and not ${this.openClock(stages, sql`${running} and c.risk_at <= now()`)}`
	}
}
