import { SlaClockOutcome } from '../../enums/SlaClockOutcome'
import type { SlaStage } from '../../enums/SlaStage'
import type { slaHolidays } from '../../schemas/slaHolidays'
import type { slaTargets } from '../../schemas/slaTargets'
import { slaStatusOf } from '../../services/slaStatus'
import type { PlainRequestSlaClock } from '../../types/PlainRequestSlaClock'
import type { SlaConfig, SlaSettings } from '../../types/SlaConfig'

import type { SerializerContext } from '@/core/serializer/types/SerializerContext'

const pad = (value: number) => String(value).padStart(2, '0')

export const minutesToTime = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`

export default class SlaSerializer {
	constructor(protected context: SerializerContext) {}

	async settings(settings: SlaSettings) {
		return {
			time_zone: settings.timeZone,
			work_days: settings.workDays,
			work_start: minutesToTime(settings.workStartMinute),
			work_end: minutesToTime(settings.workEndMinute),
			at_risk_percent: settings.atRiskPercent,
		}
	}

	async holiday(holiday: typeof slaHolidays.$inferSelect) {
		return { id: holiday.id, day: holiday.day, name: holiday.name }
	}

	async target(target: Pick<typeof slaTargets.$inferSelect, 'stage' | 'businessImpact' | 'targetMinutes'>) {
		return {
			stage: this.context.localize('enums.sla_stage', target.stage),
			business_impact: this.context.localize('enums.business_impact', target.businessImpact),
			target_hours: target.targetMinutes / 60,
		}
	}

	/** Elapsed business minutes of a clock: what it took when finished, what has passed so far when running. */
	private elapsed(clock: PlainRequestSlaClock, config: SlaConfig, now: Date): number {
		if (clock.elapsedMinutes !== null) return clock.elapsedMinutes

		const until = clock.pausedAt ?? now

		return Math.max(0, config.calendar.businessMinutesBetween(clock.startedAt, until) - clock.pausedMinutes)
	}

	/** One clock as the details page shows it. */
	clock(clock: PlainRequestSlaClock, config: SlaConfig, now: Date = new Date()) {
		const status = slaStatusOf(clock, now)
		const elapsed = this.elapsed(clock, config, now)

		return {
			id: clock.id,
			stage: this.context.localize('enums.sla_stage', clock.stage),
			attempt: clock.attempt,
			status: status ? this.context.localize('enums.sla_status', status) : null,
			is_open: clock.outcome === SlaClockOutcome.Open,
			is_paused: clock.pausedAt !== null,
			started_at: clock.startedAt,
			ended_at: clock.endedAt,
			due_at: clock.dueAt,
			target_minutes: clock.targetMinutes,
			elapsed_minutes: elapsed,
			// Negative once the target has passed
			remaining_minutes: clock.targetMinutes - elapsed,
		}
	}

	/** The compact form for board cards and lists. */
	summary(summary: { status: string; stage: SlaStage; dueAt: Date } | null) {
		if (!summary) return null

		return {
			status: this.context.localize('enums.sla_status', summary.status),
			stage: this.context.localize('enums.sla_stage', summary.stage),
			due_at: summary.dueAt,
		}
	}
}
