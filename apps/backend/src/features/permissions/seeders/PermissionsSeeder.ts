import { permissions } from '../schemas/permissions'

import database from '@/core/database'
import { attachmentPermissions } from '@/features/attachments/constants/attachmentPermissions'
import { logPermissions } from '@/features/logs/constants/logPermissions'
import { rolePermissions } from '@/features/roles/constants/rolePermissions'
import { userPermissions } from '@/features/users/constants/userPermissions'

const permissionsArray = [...attachmentPermissions, ...logPermissions, ...rolePermissions, ...userPermissions]

export default class PermissionsSeeder {
	static async seed() {
		await database.insert(permissions).values(permissionsArray)
	}
}
