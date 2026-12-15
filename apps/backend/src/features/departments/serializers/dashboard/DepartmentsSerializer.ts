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

	/** Heads come from `department_heads` (a department can have several). */
	private heads(department: Department) {
		return (department.heads ?? [])
			.filter((head) => head.user && !head.user.deletedAt)
			.map((head) => ({
				id: head.user!.id,
				full_name: head.user!.fullName,
				email: head.user!.email,
			}))
	}

	async brief(department: Department | null) {
		if (!department) return null

		return {
			id: department.id,
			name: department.name,
			is_active: department.isActive,
			heads: this.heads(department),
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
			heads: this.heads(department),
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
			heads: this.heads(department),
			created_at: department.createdAt,
			updated_at: department.updatedAt,
		}
	}
}
