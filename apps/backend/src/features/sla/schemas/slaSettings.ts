import { integer, pgTable, varchar } from 'drizzle-orm/pg-core'

import { timestampsColumns, uuidPrimaryColumn } from '@/core/drizzle/columns'

/** A single row: when the business is open and when a clock is considered at risk. */
export const slaSettings = pgTable('sla_settings', {
	...uuidPrimaryColumn,
	timeZone: varchar().notNull().default('Africa/Cairo'),
	// ISO weekdays (1 = Monday ... 7 = Sunday). The default work week is Sunday to Thursday.
	workDays: integer().array().notNull().default([7, 1, 2, 3, 4]),
	// Minutes from midnight in the time zone (540 = 09:00)
	workStartMinute: integer().notNull().default(540),
	workEndMinute: integer().notNull().default(1020),
	// A clock is at risk once this share of its target has elapsed
	atRiskPercent: integer().notNull().default(75),
	...timestampsColumns,
})

export const slaSettingsColumns = Object.keys(slaSettings)
