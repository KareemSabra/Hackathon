import { relations } from 'drizzle-orm'
import { index, pgEnum, pgTable, uuid, varchar } from 'drizzle-orm/pg-core'

import { LogAction } from '../../../enums/Action'
import { LogFieldType } from '../../../enums/FieldType'
import { LogReferenceType } from '../enums/LogReferenceType'

import { timestampsColumns, uuidPrimaryColumn } from '@/core/drizzle/columns'
import { logFields } from '@/features/logFields/schemas/logFields'
import { users } from '@/features/users/schemas/users'
export const logActionEnum = pgEnum('log_action', LogAction)
export const logFieldTypeEnum = pgEnum('log_field_type', LogFieldType)
export const logReferenceTypeEnum = pgEnum('log_reference_type', LogReferenceType)

export const logs = pgTable(
	'logs',
	{
		...uuidPrimaryColumn,
		userId: uuid()
			.references(() => users.id)
			.notNull(),
		referenceId: uuid(),
		referenceType: logReferenceTypeEnum(),
		action: logActionEnum(),
		field: varchar(),
		fieldType: logFieldTypeEnum(),
		oldValueId: uuid().references(() => logFields.id),
		newValueId: uuid().references(() => logFields.id),
		...timestampsColumns,
	},
	(table) => [
		index('logs_reference_id_idx').on(table.referenceId),
		index('logs_reference_type_idx').on(table.referenceType),
	]
)

export const logsRelations = relations(logs, ({ one }) => ({
	user: one(users, {
		fields: [logs.userId],
		references: [users.id],
		relationName: 'userLogs',
	}),
	oldValue: one(logFields, {
		fields: [logs.oldValueId],
		references: [logFields.id],
		relationName: 'oldValueLogs',
	}),
	newValue: one(logFields, {
		fields: [logs.newValueId],
		references: [logFields.id],
		relationName: 'newValueLogs',
	}),
}))

export const logColumns = Object.keys(logs)
