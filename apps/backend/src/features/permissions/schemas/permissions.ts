import { relations } from 'drizzle-orm'
import { boolean, jsonb, pgEnum, pgTable, varchar } from 'drizzle-orm/pg-core'

import { serialPrimaryColumn, timestampsColumns } from '@/core/drizzle/columns'
import type { LocalizedObject } from '@/core/serializer/types/LocalizedObject'
import { PermissionGroups } from '@/features/permissions/enums/PermissionGroups'
import { rolePermissions } from '@/features/rolePermissions/schemas/rolePermissions'

export const permissionGroupEnum = pgEnum('feature', PermissionGroups)

export const permissions = pgTable('permissions', {
	...serialPrimaryColumn,
	key: varchar().notNull(),
	title: jsonb().notNull().$type<LocalizedObject>(),
	isActive: boolean().default(true),
	feature: permissionGroupEnum().notNull(),
	...timestampsColumns,
})

export const permissionsRelations = relations(permissions, ({ many }) => ({
	rolePermissions: many(rolePermissions),
}))

export const permissionColumns = Object.keys(permissions)
