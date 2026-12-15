import { date, pgTable, varchar } from 'drizzle-orm/pg-core'

import { timestampsColumns, uuidPrimaryColumn } from '@/core/drizzle/columns'

export const slaHolidays = pgTable('sla_holidays', {
	...uuidPrimaryColumn,
	// Calendar day in the SLA time zone, as YYYY-MM-DD
	day: date({ mode: 'string' }).notNull().unique(),
	name: varchar().notNull(),
	...timestampsColumns,
})
