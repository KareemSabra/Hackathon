import { relations } from 'drizzle-orm'
import { index, pgTable, text, uuid } from 'drizzle-orm/pg-core'

import { timestampsColumns, uuidPrimaryColumn } from '@/core/drizzle/columns'
import { requestStatusEnum } from '@/features/requests/schemas/requestEnums'
import { requests } from '@/features/requests/schemas/requests'
import { users } from '@/features/users/schemas/users'

export const requestStatusHistory = pgTable(
	'request_status_history',
	{
		...uuidPrimaryColumn,
		requestId: uuid()
			.references(() => requests.id)
			.notNull(),
		// Null for the first entry (the submission)
		fromStatus: requestStatusEnum(),
		toStatus: requestStatusEnum().notNull(),
		changedById: uuid()
			.references(() => users.id)
			.notNull(),
		reason: text(),
		...timestampsColumns,
	},
	(table) => [index('request_status_history_request_id_idx').on(table.requestId)]
)

export const requestStatusHistoryRelations = relations(requestStatusHistory, ({ one }) => ({
	request: one(requests, {
		fields: [requestStatusHistory.requestId],
		references: [requests.id],
	}),
	changedBy: one(users, {
		fields: [requestStatusHistory.changedById],
		references: [users.id],
	}),
}))
