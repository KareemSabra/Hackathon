import { DateTime } from 'luxon'
import { z } from 'zod/v4'

import { SlaStage } from '../../enums/SlaStage'

import type { ValidatorContext } from '@/core/validator/types/ValidatorContext'
import { analyticsRanges } from '@/features/analytics/constants/analyticsRanges'
import { BusinessImpact } from '@/features/requests/enums/BusinessImpact'

const time = /^([01]\d|2[0-3]):([0-5]\d)$/

export const timeToMinutes = (value: string): number => {
	const [hours, minutes] = value.split(':').map(Number)

	return hours * 60 + minutes
}

const translate = (context: ValidatorContext, key: string) => context.i18n.t(`sla.${key}`)

export default class SlaValidator {
	constructor(protected context: ValidatorContext) {}

	overview() {
		return z.object({
			range: z.enum(Object.keys(analyticsRanges) as [keyof typeof analyticsRanges]).optional(),
		})
	}

	updateSettings() {
		const t = translate.bind(null, this.context)

		return z
			.object({
				time_zone: z
					.string()
					.trim()
					.refine((value) => DateTime.local().setZone(value).isValid, { message: t('Invalid_Time_Zone_Message') })
					.optional(),
				work_days: z
					.array(z.number().int().min(1).max(7))
					.min(1, { message: t('Work_Days_Required_Message') })
					.refine((days) => new Set(days).size === days.length)
					.optional(),
				work_start: z.string().regex(time, { message: t('Invalid_Time_Message') }).optional(),
				work_end: z.string().regex(time, { message: t('Invalid_Time_Message') }).optional(),
				at_risk_percent: z.number().int().min(1).max(99).optional(),
			})
			.refine(
				(body) => !body.work_start || !body.work_end || timeToMinutes(body.work_end) > timeToMinutes(body.work_start),
				{ message: t('End_Before_Start_Message'), path: ['work_end'] }
			)
	}

	createHoliday() {
		return z.object({
			day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => DateTime.fromISO(value).isValid),
			name: z.string().trim().min(1).max(200),
		})
	}

	holiday() {
		return z.object({ id: z.uuidv7() })
	}

	updateTargets() {
		return z.object({
			targets: z
				.array(
					z.object({
						stage: z.enum(SlaStage),
						business_impact: z.enum(BusinessImpact),
						// Business hours, quarter of an hour at the smallest
						target_hours: z.number().min(0.25).max(10_000),
					})
				)
				.min(1),
		})
	}
}
