import { relations } from 'drizzle-orm'
import { boolean, index, pgEnum, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'

import { timestampsColumns, uuidPrimaryColumn } from '@/core/drizzle/columns'
import { Gender } from '@/enums/Gender'
import { attachments } from '@/features/attachments/schemas/attachments'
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
		phone: varchar().notNull(),
		password: varchar().notNull(),
		gender: genderEnum().notNull(),
		verifiedAt: timestamp({ withTimezone: true }),
		isActive: boolean().default(true),
		roleId: uuid().references(() => roles.id),
		jobTitle: varchar(),
		...timestampsColumns,
	},
	(table) => [
		index('users_email_idx').on(table.email),
		index('users_username_idx').on(table.username),
		index('users_phone_idx').on(table.phone),
		index('users_is_active_idx').on(table.isActive),
	]
)

export const usersRelations = relations(users, ({ one, many }) => ({
	role: one(roles, {
		fields: [users.roleId],
		references: [roles.id],
	}),
	logs: many(logs),
	verificationCodes: many(verificationCodes),
	attachments: many(attachments),
}))

export const userColumns = Object.keys(users)
