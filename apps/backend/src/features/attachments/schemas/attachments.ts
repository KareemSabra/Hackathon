import { relations } from 'drizzle-orm'
import { index, jsonb, pgEnum, pgTable, real, uuid, varchar } from 'drizzle-orm/pg-core'

import { AttachmentReferenceType } from '../enums/AttachmentReferenceType'

import { timestampsColumns, uuidPrimaryColumn } from '@/core/drizzle/columns'
import { requests } from '@/features/requests/schemas/requests'
import { users } from '@/features/users/schemas/users'

export const referenceTypeEnum = pgEnum('attachment_reference_type', AttachmentReferenceType)

export const attachments = pgTable(
	'attachments',
	{
		...uuidPrimaryColumn,
		referenceId: uuid(),
		referenceType: referenceTypeEnum(),
		originalFileName: varchar().notNull(),
		fileName: varchar().notNull(),
		fileType: varchar().notNull(),
		fileSize: real().notNull(),
		fileUrl: varchar().notNull(),
		contentType: varchar().notNull(),
		metadata: jsonb(),
		...timestampsColumns,
	},
	(table) => [index('reference_id_idx').on(table.referenceId), index('reference_type_idx').on(table.referenceType)]
)

export const attachmentsRelations = relations(attachments, ({ one }) => ({
	user: one(users, {
		fields: [attachments.referenceId],
		references: [users.id],
		relationName: 'userAttachments',
	}),
	request: one(requests, {
		fields: [attachments.referenceId],
		references: [requests.id],
		relationName: 'requestAttachments',
	}),
}))

export const attachmentColumns = Object.keys(attachments)
