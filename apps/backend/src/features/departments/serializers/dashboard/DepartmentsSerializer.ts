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
}
