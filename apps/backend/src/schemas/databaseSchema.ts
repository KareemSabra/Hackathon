import { attachments, attachmentsRelations } from '@/features/attachments/schemas/attachments'
import { logFields, logFieldsRelations } from '@/features/logFields/schemas/logFields'
import { logs, logsRelations } from '@/features/logs/schemas/logs'
import { permissions, permissionsRelations } from '@/features/permissions/schemas/permissions'
import { rolePermissions, rolePermissionsRelations } from '@/features/rolePermissions/schemas/rolePermissions'
import { roles, rolesRelations } from '@/features/roles/schemas/roles'
import { users, usersRelations } from '@/features/users/schemas/users'
import { verificationCodes, verificationCodesRelations } from '@/features/verificationCodes/schemas/verificationCodes'

export const databaseSchema = {
	users,
	usersRelations,
	verificationCodes,
	verificationCodesRelations,
	attachments,
	attachmentsRelations,
	permissions,
	permissionsRelations,
	roles,
	rolesRelations,
	rolePermissions,
	rolePermissionsRelations,
	logs,
	logsRelations,
	logFields,
	logFieldsRelations,
}
