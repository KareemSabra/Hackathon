import { relations } from 'drizzle-orm'
import { integer, pgTable, uuid } from 'drizzle-orm/pg-core'

import { timestampsColumns, uuidPrimaryColumn } from '@/core/drizzle/columns'
import { permissions } from '@/features/permissions/schemas/permissions'
import { roles } from '@/features/roles/schemas/roles'

export const rolePermissions = pgTable('role_permissions', {
	...uuidPrimaryColumn,
	roleId: uuid('role_id')
		.references(() => roles.id, { onDelete: 'cascade' })
		.notNull(),
	permissionId: integer('permission_id')
		.references(() => permissions.id)
		.notNull(),
	...timestampsColumns,
})

export const rolePermissionsRelations = relations(rolePermissions, ({ one }) => ({
	role: one(roles, {
		fields: [rolePermissions.roleId],
		references: [roles.id],
	}),
	permission: one(permissions, {
		fields: [rolePermissions.permissionId],
		references: [permissions.id],
	}),
}))

export const rolePermissionColumns = Object.keys(rolePermissions)
