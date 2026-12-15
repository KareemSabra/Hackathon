import { departments } from '../schemas/departments'

import database from '@/core/database'

/** Master data: departments list (Denamo Radar PDF, section 4). */
export const departmentNames = [
	'Operations - Fulfilment',
	'Operations - Logistics',
	'Commercial - Sales',
	'Commercial - Procurement',
	'Master Data Management',
	'Finance',
	'IT',
]

export default class DepartmentsSeeder {
	/** Idempotent: adds the missing departments. */
	static async seed() {
		const existing = await database.select().from(departments)
		const existingNames = new Set(existing.map((department) => department.name))

		const missing = departmentNames.filter((name) => !existingNames.has(name))

		if (missing.length > 0) {
			await database.insert(departments).values(missing.map((name) => ({ name })))
		}
	}
}
