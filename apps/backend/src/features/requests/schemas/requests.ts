import { relations } from 'drizzle-orm'
import { boolean, index, jsonb, pgSequence, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'

import { RequestStatus } from '../enums/RequestStatus'
import type { RequestDetails } from '../types/RequestDetails'

import { businessImpactEnum, requestModuleEnum, requestStatusEnum, requestTypeEnum } from './requestEnums'

import { timestampsColumns, uuidPrimaryColumn } from '@/core/drizzle/columns'
import { attachments } from '@/features/attachments/schemas/attachments'
import { departments } from '@/features/departments/schemas/departments'
import { requestComments } from '@/features/requestComments/schemas/requestComments'
import { requestStatusHistory } from '@/features/requestStatusHistory/schemas/requestStatusHistory'
import { users } from '@/features/users/schemas/users'

/** Sequence behind the tracking ID (GP-000124). Only consumed when a request is submitted, never for drafts. */
export const requestCodeSequence = pgSequence('request_code_seq', { startWith: 1, increment: 1 })

export const requests = pgTable(
	'requests',
	{
		...uuidPrimaryColumn,
		// Null while the request is a draft
		code: varchar().unique(),
		type: requestTypeEnum().notNull(),
		status: requestStatusEnum().notNull().default(RequestStatus.PendingHodApproval),
		// Drafts are saved with relaxed validation, so these are nullable at the database level
		title: varchar(),
		module: requestModuleEnum(),
		moduleOther: varchar(),
		businessImpact: businessImpactEnum(),
		relatedRecordId: varchar(),
		details: jsonb().$type<RequestDetails>().notNull().default({}),
		requesterId: uuid()
			.references(() => users.id)
			.notNull(),
		departmentId: uuid().references(() => departments.id),
		approvingHodId: uuid().references(() => users.id),
		isDraft: boolean().notNull().default(false),
		isExpedited: boolean().notNull().default(false),
		submittedAt: timestamp({ withTimezone: true, mode: 'date', precision: 0 }),
		...timestampsColumns,
	},
	(table) => [
		index('requests_status_idx').on(table.status),
		index('requests_type_idx').on(table.type),
		index('requests_requester_id_idx').on(table.requesterId),
		index('requests_department_id_idx').on(table.departmentId),
		index('requests_approving_hod_id_idx').on(table.approvingHodId),
	]
)

export const requestsRelations = relations(requests, ({ one, many }) => ({
	requester: one(users, {
		fields: [requests.requesterId],
		references: [users.id],
		relationName: 'requesterRequests',
	}),
	approvingHod: one(users, {
		fields: [requests.approvingHodId],
		references: [users.id],
		relationName: 'approvingHodRequests',
	}),
	department: one(departments, {
		fields: [requests.departmentId],
		references: [departments.id],
	}),
	comments: many(requestComments),
	statusHistory: many(requestStatusHistory),
	attachments: many(attachments, { relationName: 'requestAttachments' }),
}))

export const requestColumns = Object.keys(requests)
