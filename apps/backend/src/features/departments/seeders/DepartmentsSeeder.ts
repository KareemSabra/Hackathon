import { eq } from 'drizzle-orm'

import { departments } from '../schemas/departments'

import database from '@/core/database'

/** Master data: the only departments the seeder keeps active. */
export const departmentNames = [
	'Operations - Fulfilment',
	'Operations - Logistics',
	'Commercial - Sales',
	'Commercial - Procurement',
	'Master Data Management',
	'Finance',
]

export default class DepartmentsSeeder {
	/** Idempotent: active departments become exactly `departmentNames`. */
	static async seed() {
		const existing = await database.select().from(departments)
		const wanted = new Set<string>(departmentNames)

		for (const department of existing) {
			const keep = wanted.has(department.name)

			if (keep && department.deletedAt) {
				await database
					.update(departments)
					.set({ deletedAt: null, updatedAt: new Date() })
					.where(eq(departments.id, department.id))
			}

			if (!keep && !department.deletedAt) {
				await database
					.update(departments)
					.set({ deletedAt: new Date(), updatedAt: new Date() })
					.where(eq(departments.id, department.id))
			}
		}

		const present = new Set(
			existing.filter((department) => wanted.has(department.name)).map((department) => department.name)
		)
		const missing = departmentNames.filter((name) => !present.has(name))

		if (missing.length > 0) {
			await database.insert(departments).values(missing.map((name) => ({ name })))
		}
	}
}
