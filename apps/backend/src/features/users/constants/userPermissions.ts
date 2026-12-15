import { UserPermission } from '../enums/UserPermission'

import { PermissionGroups } from '@/features/permissions/enums/PermissionGroups'

export const userPermissions = [
	{
		key: UserPermission.List,
		feature: PermissionGroups.Users,
		title: {
			en: 'List Users',
			ar: 'عرض المستخدمين',
		},
	},
	{
		key: UserPermission.Show,
		feature: PermissionGroups.Users,
		title: {
			en: 'Show User',
			ar: 'عرض المستخدم',
		},
	},
	{
		key: UserPermission.Create,
		feature: PermissionGroups.Users,
		title: {
			en: 'Create User',
			ar: 'إنشاء المستخدم',
		},
	},
	{
		key: UserPermission.Update,
		feature: PermissionGroups.Users,
		title: {
			en: 'Update User',
			ar: 'تعديل المستخدم',
		},
	},
	{
		key: UserPermission.Delete,
		feature: PermissionGroups.Users,
		title: {
			en: 'Delete User',
			ar: 'حذف المستخدم',
		},
	},
	{
		key: UserPermission.Activate,
		feature: PermissionGroups.Users,
		title: {
			en: 'Activate User',
			ar: 'تفعيل المستخدم',
		},
	},
	{
		key: UserPermission.Deactivate,
		feature: PermissionGroups.Users,
		title: {
			en: 'Deactivate User',
			ar: 'تعطيل المستخدم',
		},
	},
]
