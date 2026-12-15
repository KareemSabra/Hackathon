import { relations } from 'drizzle-orm'
import { type AnyPgColumn, boolean, index, pgEnum, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'

import { timestampsColumns, uuidPrimaryColumn } from '@/core/drizzle/columns'
import { Gender } from '@/enums/Gender'
import { attachments } from '@/features/attachments/schemas/attachments'
import { departmentHeads } from '@/features/departmentHeads/schemas/departmentHeads'
import { departments } from '@/features/departments/schemas/departments'
import { logs } from '@/features/logs/schemas/logs'
import { roles } from '@/features/roles/schemas/roles'
import { verificationCodes } from '@/features/verificationCodes/schemas/verificationCodes'

export const genderEnum = pgEnum('gender', Gender)

export const users = pgTable(
	'users',
	{
		...uuidPrimaryColumn,
		fullName: varchar().notNull(),
		email: varchar().notNull(),
		username: varchar(),
		phone: varchar(),
		// Nullable: portal users are created pending (without a password) until they verify their email
		password: varchar(),
		gender: genderEnum(),
		verifiedAt: timestamp({ withTimezone: true }),
		isActive: boolean().default(true),
		roleId: uuid().references(() => roles.id),
		departmentId: uuid().references((): AnyPgColumn => departments.id),
		jobTitle: varchar(),
		// The Head of Technology decides on requests waiting for tech review
		isTechHead: boolean().notNull().default(false),
		// Technology staff (not the head) see the requests in the technology delivery statuses only
		isTech: boolean().notNull().default(false),
		...timestampsColumns,
	},
	(table) => [
		index('users_email_idx').on(table.email),
		index('users_username_idx').on(table.username),
		index('users_phone_idx').on(table.phone),
		index('users_is_active_idx').on(table.isActive),
		index('users_department_id_idx').on(table.departmentId),
	]
)

export const usersRelations = relations(users, ({ one, many }) => ({
	role: one(roles, {
		fields: [users.roleId],
		references: [roles.id],
	}),
	department: one(departments, {
		fields: [users.departmentId],
		references: [departments.id],
		relationName: 'departmentMembers',
	}),
	headedDepartments: many(departments, { relationName: 'departmentHead' }),
	logs: many(logs),
	verificationCodes: many(verificationCodes),
	attachments: many(attachments),
	headOfDepartments: many(departmentHeads),
}))

export const userColumns = Object.keys(users)
