import type { RolePermission } from '../../types/RolePermission'

import type { SerializerContext } from '@/core/serializer/types/SerializerContext'
import PermissionsSerializer from '@/features/permissions/serializers/dashboard/PermissionsSerializer'
import RolesSerializer from '@/features/roles/serializers/dashboard/RolesSerializer'

export default class RolePermissionsSerializer {
	constructor(protected context: SerializerContext) {}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Summary
	// ----------------------------------------------------------------------------------------------------
	async summary(rolePermission: RolePermission | null) {
		if (!rolePermission) return null

		return {
			id: rolePermission.id,
			role: rolePermission.role ? await new RolesSerializer(this.context).summary(rolePermission.role) : null,
			permission: rolePermission.permission
				? await new PermissionsSerializer(this.context).summary(rolePermission.permission)
				: null,
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Brief
	// ----------------------------------------------------------------------------------------------------
	async brief(rolePermission: RolePermission | null) {
		if (!rolePermission) return null

		return {
			id: rolePermission.id,
			role: rolePermission.role ? await new RolesSerializer(this.context).summary(rolePermission.role) : null,
			permission: rolePermission.permission
				? await new PermissionsSerializer(this.context).summary(rolePermission.permission)
				: null,
			created_at: rolePermission.createdAt,
			updated_at: rolePermission.updatedAt,
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Full Details
	// ----------------------------------------------------------------------------------------------------
	async full(rolePermission: RolePermission | null) {
		if (!rolePermission) return null

		return {
			id: rolePermission.id,
			role: rolePermission.role ? await new RolesSerializer(this.context).summary(rolePermission.role) : null,
			permission: rolePermission.permission
				? await new PermissionsSerializer(this.context).summary(rolePermission.permission)
				: null,
			created_at: rolePermission.createdAt,
			updated_at: rolePermission.updatedAt,
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Upserted
	// ----------------------------------------------------------------------------------------------------
	async upserted(rolePermission: RolePermission | null) {
		if (!rolePermission) return null

		return {
			id: rolePermission.id,
			role_id: rolePermission.roleId,
			permission_id: rolePermission.permissionId,
			created_at: rolePermission.createdAt,
			updated_at: rolePermission.updatedAt,
		}
	}
}
