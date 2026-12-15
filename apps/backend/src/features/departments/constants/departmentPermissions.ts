import { DepartmentPermission } from '../enums/DepartmentPermission'

import { PermissionGroups } from '@/features/permissions/enums/PermissionGroups'

export const departmentPermissions = [
	{
		key: DepartmentPermission.List,
		feature: PermissionGroups.Departments,
		title: {
			en: 'List Departments',
			ar: 'عرض الأقسام',
		},
	},
	{
		key: DepartmentPermission.Show,
		feature: PermissionGroups.Departments,
		title: {
			en: 'Show Department',
			ar: 'عرض القسم',
		},
	},
	{
		key: DepartmentPermission.Create,
		feature: PermissionGroups.Departments,
		title: {
			en: 'Create Department',
			ar: 'إنشاء قسم',
		},
	},
	{
		key: DepartmentPermission.Update,
		feature: PermissionGroups.Departments,
		title: {
			en: 'Update Department',
			ar: 'تعديل القسم',
		},
	},
	{
		key: DepartmentPermission.Delete,
		feature: PermissionGroups.Departments,
		title: {
			en: 'Delete Department',
			ar: 'حذف القسم',
		},
	},
]
