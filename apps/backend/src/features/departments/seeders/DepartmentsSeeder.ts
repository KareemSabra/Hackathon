import { departments } from '../schemas/departments'

import database from '@/core/database'

export default class DepartmentsSeeder {
	static async seed() {
		await database
			.insert(departments)
			.values(
				[
					'Sales',
					'Procurement',
					'Logistics',
					'Warehouse',
					'Finance',
					'Customer Support',
					'Marketing',
					'Human Resources',
					'IT',
					'Operations',
				].map((name) => ({ name }))
			)
	}
}
