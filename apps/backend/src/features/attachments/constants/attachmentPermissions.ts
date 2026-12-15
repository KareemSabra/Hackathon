import { AttachmentPermission } from '../enums/AttachmentPermission'

import { PermissionGroups } from '@/features/permissions/enums/PermissionGroups'

export const attachmentPermissions = [
	{
		key: AttachmentPermission.List,
		feature: PermissionGroups.Attachments,
		title: {
			en: 'List Attachments',
			ar: 'عرض المرفقات',
		},
	},
	{
		key: AttachmentPermission.Show,
		feature: PermissionGroups.Attachments,
		title: {
			en: 'Show Attachment',
			ar: 'عرض المرفق',
		},
	},
	{
		key: AttachmentPermission.Create,
		feature: PermissionGroups.Attachments,
		title: {
			en: 'Create Attachments',
			ar: 'إنشاء المرفقات',
		},
	},
	{
		key: AttachmentPermission.Update,
		feature: PermissionGroups.Attachments,
		title: {
			en: 'Update Attachments',
			ar: 'تعديل المرفقات',
		},
	},
	{
		key: AttachmentPermission.Delete,
		feature: PermissionGroups.Attachments,
		title: {
			en: 'Delete Attachments',
			ar: 'حذف المرفقات',
		},
	},
]
