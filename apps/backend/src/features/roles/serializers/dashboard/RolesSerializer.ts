import type { Role } from '../../types/Role'

import type { SerializerContext } from '@/core/serializer/types/SerializerContext'
import PermissionsSerializer from '@/features/permissions/serializers/dashboard/PermissionsSerializer'

export default class RolesSerializer {
	constructor(protected context: SerializerContext) {}

	async summary(role: Role | null) {
		if (!role) return null

		return {
			id: role.id,
			title: role.title,
			is_active: role.isActive,
			has_full_access: role.hasFullAccess,
		}
	}

	async brief(role: Role | null) {
		if (!role) return null

		const permissions = await Promise.all(
			role.rolePermissions?.map(async (rolePermission) =>
				rolePermission.permission
					? new PermissionsSerializer(this.context).summary(rolePermission.permission)
					: null
			) ?? []
		)
		return {
			id: role.id,
			title: role.title,
			is_active: role.isActive,
			permissions,
			is_editable: true,
			has_full_access: role.hasFullAccess,
			created_at: role.createdAt,
			updated_at: role.updatedAt,
		}
	}

	async full(role: Role | null) {
		if (!role) return null

		const permissions = await Promise.all(
			role.rolePermissions?.map(async (rolePermission) =>
				rolePermission.permission
					? new PermissionsSerializer(this.context).summary(rolePermission.permission)
					: null
			) ?? []
		)

		return {
			id: role.id,
			title: role.title,
			is_active: role.isActive,
			permissions,
			has_full_access: role.hasFullAccess,
			is_editable: true,
			created_at: role.createdAt,
			updated_at: role.updatedAt,
		}
	}

	async upserted(role: Role | null) {
		if (!role) return null

		return {
			id: role.id,
			title: role.title,
			is_active: role.isActive,
			has_full_access: role.hasFullAccess,
			is_editable: true,
			created_at: role.createdAt,
			updated_at: role.updatedAt,
		}
	}
}
