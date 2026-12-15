import type { PlainRolePermission } from './PlainRolePermission'

import type { Permission } from '@/features/permissions/types/Permission'
import type { Role } from '@/features/roles/types/Role'

export type RolePermission = PlainRolePermission & {
	role?: Role
	permission?: Permission
}
