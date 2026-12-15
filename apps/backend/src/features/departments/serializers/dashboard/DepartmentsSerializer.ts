import type { Department } from '../../types/Department'

import type { SerializerContext } from '@/core/serializer/types/SerializerContext'

export default class DepartmentsSerializer {
	constructor(protected context: SerializerContext) {}

	async summary(department: Department | null) {
		if (!department) return null

		return {
			id: department.id,
			name: department.name,
		}
	}

	private head(department: Department) {
		if (!department.head) return null

		return {
			id: department.head.id,
			full_name: department.head.fullName,
			email: department.head.email,
		}
	}

	async brief(department: Department | null) {
		if (!department) return null

		return {
			id: department.id,
			name: department.name,
			is_active: department.isActive,
			head_id: department.headId,
			head: this.head(department),
			created_at: department.createdAt,
			updated_at: department.updatedAt,
		}
	}

	async full(department: Department | null) {
		if (!department) return null

		return {
			id: department.id,
			name: department.name,
			is_active: department.isActive,
			head_id: department.headId,
			head: this.head(department),
			created_at: department.createdAt,
			updated_at: department.updatedAt,
		}
	}

	async upserted(department: Department | null) {
		if (!department) return null

		return {
			id: department.id,
			name: department.name,
			is_active: department.isActive,
			head_id: department.headId,
			head: this.head(department),
			created_at: department.createdAt,
			updated_at: department.updatedAt,
		}
	}
}