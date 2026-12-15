import { SlaClockOutcome } from '../enums/SlaClockOutcome'
import { SlaStatus } from '../enums/SlaStatus'
import type { PlainRequestSlaClock } from '../types/PlainRequestSlaClock'

type ClockTiming = Pick<PlainRequestSlaClock, 'outcome' | 'pausedAt' | 'riskAt' | 'dueAt'>

/** Where a clock stands at `now`. `null` for cancelled clocks, which do not count. */
export function slaStatusOf(clock: ClockTiming, now: Date = new Date()): SlaStatus | null {
	switch (clock.outcome) {
		case SlaClockOutcome.Met: {
			return SlaStatus.Met
		}
		case SlaClockOutcome.Breached: {
			return SlaStatus.MetLate
		}
		case SlaClockOutcome.Cancelled: {
			return null
		}
		default: {
			if (clock.pausedAt) return SlaStatus.Paused
			if (now >= clock.dueAt) return SlaStatus.Breached
			if (now >= clock.riskAt) return SlaStatus.AtRisk

			return SlaStatus.OnTrack
		}
	}
}

/** Worst first, to pick the status that represents a request with several open clocks. */
const severity: Record<SlaStatus, number> = {
	[SlaStatus.Breached]: 5,
	[SlaStatus.AtRisk]: 4,
	[SlaStatus.OnTrack]: 3,
	[SlaStatus.Paused]: 2,
	[SlaStatus.MetLate]: 1,
	[SlaStatus.Met]: 0,
}

export function worstSlaStatus(statuses: (SlaStatus | null)[]): SlaStatus | null {
	let worst: SlaStatus | null = null

	for (const status of statuses) {
		if (status && (!worst || severity[status] > severity[worst])) worst = status
	}

	return worst
}
