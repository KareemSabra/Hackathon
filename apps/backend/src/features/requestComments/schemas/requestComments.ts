import { relations } from 'drizzle-orm'
import { index, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

import { RequestCommentKind } from '../enums/RequestCommentKind'

import { timestampsColumns, uuidPrimaryColumn } from '@/core/drizzle/columns'
import { requests } from '@/features/requests/schemas/requests'
import { users } from '@/features/users/schemas/users'

export const requestCommentKindEnum = pgEnum('request_comment_kind', RequestCommentKind)

export const requestComments = pgTable(
	'request_comments',
	{
		...uuidPrimaryColumn,
		requestId: uuid()
			.references(() => requests.id)
			.notNull(),
		authorId: uuid()
			.references(() => users.id)
			.notNull(),
		kind: requestCommentKindEnum().notNull().default(RequestCommentKind.Comment),
		body: text().notNull(),
		editedAt: timestamp({ withTimezone: true, mode: 'date', precision: 0 }),
		...timestampsColumns,
	},
	(table) => [index('request_comments_request_id_idx').on(table.requestId)]
)

export const requestCommentsRelations = relations(requestComments, ({ one }) => ({
	request: one(requests, {
		fields: [requestComments.requestId],
		references: [requests.id],
	}),
	author: one(users, {
		fields: [requestComments.authorId],
		references: [users.id],
	}),
}))

export const requestCommentColumns = Object.keys(requestComments)
