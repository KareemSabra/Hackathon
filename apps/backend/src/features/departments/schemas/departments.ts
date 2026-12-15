import { relations } from 'drizzle-orm'
import { boolean, pgTable, varchar } from 'drizzle-orm/pg-core'

import { timestampsColumns, uuidPrimaryColumn } from '@/core/drizzle/columns'
import { users } from '@/features/users/schemas/users'

export const departments = pgTable('departments', {
	...uuidPrimaryColumn,
	name: varchar().notNull(),
	isActive: boolean().notNull().default(true),
	...timestampsColumns,
})

export const departmentsRelations = relations(departments, ({ many }) => ({
	users: many(users),
}))

export const departmentColumns = Object.keys(departments)
