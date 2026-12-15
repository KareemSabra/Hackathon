import { LogPermission } from '../enums/LogPermission'

import { PermissionGroups } from '@/features/permissions/enums/PermissionGroups'

export const logPermissions = [
	{
		key: LogPermission.List,
		feature: PermissionGroups.Logs,
		title: {
			en: 'List Logs',
			ar: 'عرض جميع سجلات التقارير',
		},
	},
	{
		key: LogPermission.Show,
		feature: PermissionGroups.Logs,
		title: {
			en: 'Show Log',
			ar: 'عرض سجل التقرير',
		},
	},
]
