import { relations } from 'drizzle-orm'
import { boolean, pgTable, varchar } from 'drizzle-orm/pg-core'

import { uuidPrimaryColumn, timestampsColumns } from '@/core/drizzle/columns'
import { rolePermissions } from '@/features/rolePermissions/schemas/rolePermissions'
import { users } from '@/features/users/schemas/users'

export const roles = pgTable('roles', {
	...uuidPrimaryColumn,
	title: varchar().notNull(),
	isActive: boolean().notNull().default(true),
	hasFullAccess: boolean().notNull().default(false),
	canDeactivate: boolean().default(true),
	...timestampsColumns,
})

export const rolesRelations = relations(roles, ({ many }) => ({
	users: many(users),
	rolePermissions: many(rolePermissions),
}))

export const roleColumns = Object.keys(roles)
