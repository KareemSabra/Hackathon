import { isNull } from 'drizzle-orm'

import { defaultSlaSettings, defaultSlaTargetHours, fallbackImpact } from '../constants/slaDefaults'
import { slaStageOrder } from '../enums/SlaStage'
import type { SlaStage } from '../enums/SlaStage'
import { slaHolidays } from '../schemas/slaHolidays'
import { slaSettings } from '../schemas/slaSettings'
import { slaTargets } from '../schemas/slaTargets'
import type { SlaConfig, SlaSettings } from '../types/SlaConfig'

import BusinessCalendar from './BusinessCalendar'

import database from '@/core/database'
import { BusinessImpact } from '@/features/requests/enums/BusinessImpact'

export const targetKey = (stage: SlaStage, impact: BusinessImpact | null | undefined) =>
	`${stage}:${impact ?? fallbackImpact}`

/**
 * Reads the SLA configuration (working hours, holidays, targets). Plain database access on purpose: it is also used
 * by seeders and background jobs, where the repositories (which import the server) cannot be loaded.
 */
export default class SlaConfigService {
	/** Creates the settings row and the default targets that are missing. Idempotent. */
	static async ensureDefaults(): Promise<void> {
		const [settings] = await database.select({ id: slaSettings.id }).from(slaSettings).limit(1)

		if (!settings) await database.insert(slaSettings).values(defaultSlaSettings)

		const targets = await database.select().from(slaTargets).where(isNull(slaTargets.deletedAt))
		const existing = new Set(targets.map((target) => targetKey(target.stage, target.businessImpact)))
		const missing = []

		for (const stage of slaStageOrder) {
			for (const impact of Object.values(BusinessImpact)) {
				if (existing.has(targetKey(stage, impact))) continue

				missing.push({ stage, businessImpact: impact, targetMinutes: defaultSlaTargetHours[stage][impact] * 60 })
			}
		}

		if (missing.length > 0) await database.insert(slaTargets).values(missing)
	}

	static async settings(): Promise<SlaSettings> {
		const [row] = await database.select().from(slaSettings).where(isNull(slaSettings.deletedAt)).limit(1)

		if (row) return row

		await this.ensureDefaults()

		const [created] = await database.select().from(slaSettings).limit(1)

		return created
	}

	static async load(): Promise<SlaConfig> {
		const [settings, holidayRows, targetRows] = await Promise.all([
			this.settings(),
			database.select().from(slaHolidays).where(isNull(slaHolidays.deletedAt)),
			database.select().from(slaTargets).where(isNull(slaTargets.deletedAt)),
		])

		const holidays = holidayRows.map((holiday) => holiday.day)
		const targets = new Map<string, number>()

		// Defaults first, so a missing row never leaves a stage without a target
		for (const stage of slaStageOrder) {
			for (const impact of Object.values(BusinessImpact)) {
				targets.set(targetKey(stage, impact), defaultSlaTargetHours[stage][impact] * 60)
			}
		}

		for (const row of targetRows) targets.set(targetKey(row.stage, row.businessImpact), row.targetMinutes)

		return {
			settings,
			holidays,
			targets,
			calendar: new BusinessCalendar({
				timeZone: settings.timeZone,
				workDays: settings.workDays,
				workStartMinute: settings.workStartMinute,
				workEndMinute: settings.workEndMinute,
				holidays: new Set(holidays),
			}),
		}
	}
}
