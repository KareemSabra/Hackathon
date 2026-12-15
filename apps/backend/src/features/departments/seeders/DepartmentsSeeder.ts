import { eq, notInArray } from 'drizzle-orm'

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
	/** Idempotent: adds the missing departments and deactivates the ones that are no longer part of the master data. */
	static async seed() {
		const existing = await database.select().from(departments)
		const existingNames = new Set(existing.map((department) => department.name))

		const missing = departmentNames.filter((name) => !existingNames.has(name))

		if (missing.length > 0) {
			await database.insert(departments).values(missing.map((name) => ({ name })))
		}

		await database.update(departments).set({ isActive: true }).where(eq(departments.isActive, false))
		await database
			.update(departments)
			.set({ isActive: false })
			.where(notInArray(departments.name, departmentNames))
	}
}
