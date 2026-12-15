import { roles } from '../schemas/roles'

import database from '@/core/database'

export default class RolesSeeder {
	static async seed() {
		await database.insert(roles).values([
			{
				title: 'Super Admin',
				hasFullAccess: true,
				isActive: true,
				canDeactivate: false,
			},
		])
	}
}
