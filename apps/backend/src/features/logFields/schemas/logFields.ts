// import { relations } from 'drizzle-orm'
import { relations } from 'drizzle-orm'
import { index, jsonb, pgEnum, pgTable, uuid } from 'drizzle-orm/pg-core'

import { uuidPrimaryColumn, timestampsColumns } from '@/core/drizzle/columns'
import { LogReferenceType } from '@/features/logs/enums/LogReferenceType'
import { roles } from '@/features/roles/schemas/roles'
import { users } from '@/features/users/schemas/users'

export const logReferenceTypeEnum = pgEnum('log_reference_type', LogReferenceType)

export const logFields = pgTable(
	'log_fields',
	{
		...uuidPrimaryColumn,
		referenceId: uuid(),
		referenceType: logReferenceTypeEnum(),
		field: jsonb(),
		...timestampsColumns,
	},
	(table) => [
		index('log_fields_reference_id_idx').on(table.referenceId),
		index('log_fields_reference_type_idx').on(table.referenceType),
	]
)

export const logFieldsRelations = relations(logFields, ({ one }) => ({
	user: one(users, {
		fields: [logFields.referenceId],
		references: [users.id],
		relationName: 'userLogField',
	}),
	role: one(roles, {
		fields: [logFields.referenceId],
		references: [roles.id],
		relationName: 'roleLogField',
	}),
}))

export const logFieldColumns = Object.keys(logFields)
