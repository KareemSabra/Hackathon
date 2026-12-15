import type { PlainRole } from './PlainRole'

import type { RolePermission } from '@/features/rolePermissions/types/RolePermission'

export type Role = PlainRole & {
	rolePermissions?: RolePermission[]
}
