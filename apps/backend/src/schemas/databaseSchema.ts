import { attachments, attachmentsRelations } from '@/features/attachments/schemas/attachments'
import { departmentHeads, departmentHeadsRelations } from '@/features/departmentHeads/schemas/departmentHeads'
import { departments, departmentsRelations } from '@/features/departments/schemas/departments'
import { logFields, logFieldsRelations } from '@/features/logFields/schemas/logFields'
import { logs, logsRelations } from '@/features/logs/schemas/logs'
import { permissions, permissionsRelations } from '@/features/permissions/schemas/permissions'
import { requestComments, requestCommentsRelations } from '@/features/requestComments/schemas/requestComments'
import { requests, requestsRelations } from '@/features/requests/schemas/requests'
import {
	requestStatusHistory,
	requestStatusHistoryRelations,
} from '@/features/requestStatusHistory/schemas/requestStatusHistory'
import { rolePermissions, rolePermissionsRelations } from '@/features/rolePermissions/schemas/rolePermissions'
import { roles, rolesRelations } from '@/features/roles/schemas/roles'
import { requestSlaClocks, requestSlaClocksRelations } from '@/features/sla/schemas/requestSlaClocks'
import { slaHolidays } from '@/features/sla/schemas/slaHolidays'
import { slaSettings } from '@/features/sla/schemas/slaSettings'
import { slaTargets } from '@/features/sla/schemas/slaTargets'
import { users, usersRelations } from '@/features/users/schemas/users'
import { verificationCodes, verificationCodesRelations } from '@/features/verificationCodes/schemas/verificationCodes'

export const databaseSchema = {
	users,
	usersRelations,
	departments,
	departmentsRelations,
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
	departmentHeads,
	departmentHeadsRelations,
	requests,
	requestsRelations,
	requestComments,
	requestCommentsRelations,
	requestStatusHistory,
	requestStatusHistoryRelations,
	slaSettings,
	slaHolidays,
	slaTargets,
	requestSlaClocks,
	requestSlaClocksRelations,
}
