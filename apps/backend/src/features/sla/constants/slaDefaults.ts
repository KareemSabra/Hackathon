import { SlaStage } from '../enums/SlaStage'

import { BusinessImpact } from '@/features/requests/enums/BusinessImpact'

/** Used until an admin changes them in the SLA settings. Sunday to Thursday, 09:00-17:00 in Cairo. */
export const defaultSlaSettings = {
	timeZone: 'Africa/Cairo',
	workDays: [7, 1, 2, 3, 4],
	workStartMinute: 9 * 60,
	workEndMinute: 17 * 60,
	atRiskPercent: 75,
}

/** Placeholder targets in business hours (one working day is 8 hours) until the real numbers are confirmed. */
export const defaultSlaTargetHours: Record<SlaStage, Record<BusinessImpact, number>> = {
	[SlaStage.HodDecision]: {
		[BusinessImpact.Critical]: 4,
		[BusinessImpact.High]: 8,
		[BusinessImpact.Medium]: 16,
		[BusinessImpact.Low]: 24,
	},
	[SlaStage.TechReview]: {
		[BusinessImpact.Critical]: 4,
		[BusinessImpact.High]: 8,
		[BusinessImpact.Medium]: 16,
		[BusinessImpact.Low]: 24,
	},
	[SlaStage.Assessment]: {
		[BusinessImpact.Critical]: 8,
		[BusinessImpact.High]: 24,
		[BusinessImpact.Medium]: 40,
		[BusinessImpact.Low]: 80,
	},
	[SlaStage.Delivery]: {
		[BusinessImpact.Critical]: 40,
		[BusinessImpact.High]: 80,
		[BusinessImpact.Medium]: 160,
		[BusinessImpact.Low]: 320,
	},
}

/** Impact used for requests that somehow have none. */
export const fallbackImpact = BusinessImpact.Medium
