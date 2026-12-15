import { relations } from 'drizzle-orm'
import { type AnyPgColumn, boolean, index, pgTable, uuid, varchar } from 'drizzle-orm/pg-core'

import { timestampsColumns, uuidPrimaryColumn } from '@/core/drizzle/columns'
import { departmentHeads } from '@/features/departmentHeads/schemas/departmentHeads'
import { users } from '@/features/users/schemas/users'

export const departments = pgTable(
	'departments',
	{
		...uuidPrimaryColumn,
		name: varchar().notNull(),
		isActive: boolean().notNull().default(true),
		headId: uuid().references((): AnyPgColumn => users.id),
		...timestampsColumns,
	},
	(table) => [index('departments_head_id_idx').on(table.headId)]
)

export const departmentsRelations = relations(departments, ({ many, one }) => ({
	users: many(users, { relationName: 'departmentMembers' }),
	head: one(users, {
		fields: [departments.headId],
		references: [users.id],
		relationName: 'departmentHead',
	}),
	heads: many(departmentHeads),
}))

export const departmentColumns = Object.keys(departments)
