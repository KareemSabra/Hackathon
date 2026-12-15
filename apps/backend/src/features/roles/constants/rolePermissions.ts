import { RolePermission } from '../enums/RolePermission'

import { PermissionGroups } from '@/features/permissions/enums/PermissionGroups'

export const rolePermissions = [
	{
		key: RolePermission.List,
		feature: PermissionGroups.Roles,
		title: {
			en: 'List Roles',
			ar: 'عرض جميع الأدوار',
		},
	},
	{
		key: RolePermission.Show,
		feature: PermissionGroups.Roles,
		title: {
			en: 'Show Role',
			ar: 'عرض الدور',
		},
	},
	{
		key: RolePermission.Create,
		feature: PermissionGroups.Roles,
		title: {
			en: 'Create Role',
			ar: 'إنشاء الدور',
		},
	},
	{
		key: RolePermission.Update,
		feature: PermissionGroups.Roles,
		title: {
			en: 'Update Role',
			ar: 'تعديل الدور',
		},
	},
	{
		key: RolePermission.Delete,
		feature: PermissionGroups.Roles,
		title: {
			en: 'Delete Role',
			ar: 'حذف الدور',
		},
	},
]
