import { eq } from 'drizzle-orm'
import { reset as DBReset } from 'drizzle-seed'

import { users } from '../schemas/users'

import database from '@/core/database'
import { Gender } from '@/enums/Gender'
import { roles } from '@/features/roles/schemas/roles'

export default class UsersSeeder {
	static async seed() {
		const hashedPassword = await Bun.password.hash('Aabb!122')

		const superAdminRole = await database.select().from(roles).where(eq(roles.title, 'Super Admin'))

		await database.insert(users).values({
			fullName: 'Admin Denamo Gear',
			email: 'admin@yourparts.com',
			phone: '+201000000000',
			username: 'Admin_Denamo_Gear',
			verifiedAt: new Date(),
			gender: Gender.MALE,
			password: hashedPassword,
			roleId: superAdminRole[0].id,
		})
	}

	static async reset() {
		await DBReset(database, { users })
	}
}
