import { LogReferenceType } from '../../enums/LogReferenceType'
import type { Log } from '../../types/Log'

import type { SerializerContext } from '@/core/serializer/types/SerializerContext'
import RolePermissionsSerializer from '@/features/rolePermissions/serializers/dashboard/RolePermissionsSerializer'
import type { RolePermission } from '@/features/rolePermissions/types/RolePermission'
import RolesSerializer from '@/features/roles/serializers/dashboard/RolesSerializer'
import type { Role } from '@/features/roles/types/Role'
import DepartmentsSerializer from '@/features/departments/serializers/dashboard/DepartmentsSerializer'
import type { Department } from '@/features/departments/types/Department'
import UsersSerializer from '@/features/users/serializers/dashboard/UsersSerializer'
import type { User } from '@/features/users/types/User'

export default class LogsSerializer {
	constructor(protected context: SerializerContext) {}

	async getSerializer(fieldType: LogReferenceType, value: unknown) {
		switch (fieldType) {
			case LogReferenceType.User: {
				const user = value as User
				return await new UsersSerializer(this.context).summary(user)
			}
			case LogReferenceType.Role: {
				const role = value as Role
				return await new RolesSerializer(this.context).summary(role)
			}
			case LogReferenceType.RolePermission: {
				const rolePermission = value as RolePermission
				return await new RolePermissionsSerializer(this.context).summary(rolePermission)
			}
			case LogReferenceType.Department: {
				const department = value as Department
				return await new DepartmentsSerializer(this.context).summary(department)
			}
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Summary
	// ----------------------------------------------------------------------------------------------------
	async summary(log: Log | null) {
		if (!log) return null

		return {
			id: log.id,
			reference_id: log.referenceId,
			reference_type: this.context.localize('logs', log.referenceType),
			user: await new UsersSerializer(this.context).summary(log.user ?? null),
			action: this.context.localize('logs', log.action),
			field: log.field,
			field_type: log.fieldType ? this.context.localize('logs', log.fieldType) : null,
			old_value:
				log.oldValue && log.referenceType
					? await this.getSerializer(log.referenceType, log.oldValue.field as string)
					: null,
			new_value:
				log.newValue && log.referenceType
					? await this.getSerializer(log.referenceType, log.newValue.field as string)
					: null,
			created_at: log.createdAt,
			updated_at: log.updatedAt,
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Brief
	// ----------------------------------------------------------------------------------------------------
	async brief(log: Log | null) {
		if (!log) return null

		return {
			id: log.id,
			reference_id: log.referenceId,
			reference_type: this.context.localize('logs', log.referenceType),
			user: await new UsersSerializer(this.context).summary(log.user ?? null),
			action: this.context.localize('logs', log.action),
			field: log.field,
			field_type: log.fieldType ? this.context.localize('logs', log.fieldType) : null,
			old_value:
				log.oldValue && log.referenceType
					? await this.getSerializer(log.referenceType, log.oldValue.field as string)
					: null,
			new_value:
				log.newValue && log.referenceType
					? await this.getSerializer(log.referenceType, log.newValue.field as string)
					: null,
			created_at: log.createdAt,
			updated_at: log.updatedAt,
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Full Details
	// ----------------------------------------------------------------------------------------------------
	async full(log: Log | null) {
		if (!log) return null

		return {
			id: log.id,
			reference_id: log.referenceId,
			reference_type: this.context.localize('logs', log.referenceType),
			user: await new UsersSerializer(this.context).summary(log.user ?? null),
			action: this.context.localize('logs', log.action),
			field: log.field,
			field_type: log.fieldType ? this.context.localize('logs', log.fieldType) : null,
			old_value:
				log.oldValue && log.referenceType
					? await this.getSerializer(log.referenceType, log.oldValue.field as string)
					: null,
			new_value:
				log.newValue && log.referenceType
					? await this.getSerializer(log.referenceType, log.newValue.field as string)
					: null,
			created_at: log.createdAt,
			updated_at: log.updatedAt,
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Upserted
	// ----------------------------------------------------------------------------------------------------
	async upserted(log: Log | null) {
		if (!log) return null

		return {
			id: log.id,
			// Add your code here
			created_at: log.createdAt,
			updated_at: log.updatedAt,
		}
	}
}
