import type { Permission } from '../../types/Permission'

import type { SerializerContext } from '@/core/serializer/types/SerializerContext'

export default class PermissionsSerializer {
	constructor(protected context: SerializerContext) {}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Summary
	// ----------------------------------------------------------------------------------------------------
	async summary(permission: Permission | null) {
		if (!permission) return null

		return {
			id: permission.id,
			key: permission.key,
			title: this.context.getLocaleString(permission.title),
			feature: permission.feature,
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Brief
	// ----------------------------------------------------------------------------------------------------
	async brief(permission: Permission | null) {
		if (!permission) return null

		return {
			id: permission.id,
			key: permission.key,
			title: this.context.getLocaleString(permission.title),
			feature: permission.feature,
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Full Details
	// ----------------------------------------------------------------------------------------------------
	async full(permission: Permission | null) {
		if (!permission) return null

		return {
			id: permission.id,
			key: permission.key,
			title: this.context.getLocaleString(permission.title),
			feature: permission.feature,
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Upserted
	// ----------------------------------------------------------------------------------------------------
	async upserted(permission: Permission | null) {
		if (!permission) return null

		return {
			id: permission.id,
			key: permission.key,
			title: this.context.getLocaleString(permission.title),
			feature: permission.feature,
		}
	}
}
