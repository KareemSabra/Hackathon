import { permissions } from '../schemas/permissions'

import database from '@/core/database'
import { attachmentPermissions } from '@/features/attachments/constants/attachmentPermissions'
import { departmentPermissions } from '@/features/departments/constants/departmentPermissions'
import { logPermissions } from '@/features/logs/constants/logPermissions'
import { rolePermissions } from '@/features/roles/constants/rolePermissions'
import { userPermissions } from '@/features/users/constants/userPermissions'

const permissionsArray = [
	...attachmentPermissions,
	...logPermissions,
	...rolePermissions,
	...userPermissions,
	...departmentPermissions,
]

export default class PermissionsSeeder {
	static async seed() {
		await database.insert(permissions).values(permissionsArray)
	}
}
