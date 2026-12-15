import { relations } from 'drizzle-orm'
import { index, pgTable, unique, uuid } from 'drizzle-orm/pg-core'

import { timestampsColumns, uuidPrimaryColumn } from '@/core/drizzle/columns'
import { departments } from '@/features/departments/schemas/departments'
import { users } from '@/features/users/schemas/users'

/** A user can be the head of department (HOD) of one or more departments. */
export const departmentHeads = pgTable(
	'department_heads',
	{
		...uuidPrimaryColumn,
		userId: uuid()
			.references(() => users.id)
			.notNull(),
		departmentId: uuid()
			.references(() => departments.id)
			.notNull(),
		...timestampsColumns,
	},
	(table) => [
		unique('department_heads_user_department_unique').on(table.userId, table.departmentId),
		index('department_heads_department_id_idx').on(table.departmentId),
	]
)

export const departmentHeadsRelations = relations(departmentHeads, ({ one }) => ({
	user: one(users, {
		fields: [departmentHeads.userId],
		references: [users.id],
	}),
	department: one(departments, {
		fields: [departmentHeads.departmentId],
		references: [departments.id],
	}),
}))
