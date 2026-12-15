import { relations } from 'drizzle-orm'
import { index, integer, pgTable, timestamp, uuid } from 'drizzle-orm/pg-core'

import { SlaClockOutcome } from '../enums/SlaClockOutcome'

import { slaClockOutcomeEnum, slaStageEnum } from './slaEnums'

import { timestampsColumns, uuidPrimaryColumn } from '@/core/drizzle/columns'
import { requests } from '@/features/requests/schemas/requests'

const moment = () => timestamp({ withTimezone: true, mode: 'date', precision: 0 })

/**
 * One run of a stage's clock. A request that re-enters a stage gets a new attempt. The target and deadlines are
 * snapshotted when the clock starts, so editing the targets later never rewrites history.
 */
export const requestSlaClocks = pgTable(
	'request_sla_clocks',
	{
		...uuidPrimaryColumn,
		requestId: uuid()
			.references(() => requests.id)
			.notNull(),
		stage: slaStageEnum().notNull(),
		attempt: integer().notNull().default(1),
		startedAt: moment().notNull(),
		endedAt: moment(),
		// Set while the clock is paused (delivery waits on the requester in Pending UAT)
		pausedAt: moment(),
		// Business minutes spent paused, excluded from the elapsed time
		pausedMinutes: integer().notNull().default(0),
		targetMinutes: integer().notNull(),
		// When the at-risk threshold and the deadline are reached (shifted forward when the clock was paused)
		riskAt: moment().notNull(),
		dueAt: moment().notNull(),
		// Business minutes the stage took, written when the clock ends
		elapsedMinutes: integer(),
		outcome: slaClockOutcomeEnum().notNull().default(SlaClockOutcome.Open),
		warnedAt: moment(),
		breachNotifiedAt: moment(),
		...timestampsColumns,
	},
	(table) => [
		index('request_sla_clocks_request_stage_idx').on(table.requestId, table.stage),
		index('request_sla_clocks_open_idx').on(table.outcome, table.dueAt),
	]
)

export const requestSlaClocksRelations = relations(requestSlaClocks, ({ one }) => ({
	request: one(requests, {
		fields: [requestSlaClocks.requestId],
		references: [requests.id],
	}),
}))
