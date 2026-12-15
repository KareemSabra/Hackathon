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
			fullName: 'Kareem Sabra',
			email: 'kareem20sabra@gmail.com',
			phone: '+201288326175',
			username: 'Kareem_Sabra',
			gender: Gender.MALE,
			password: hashedPassword,
			roleId: superAdminRole[0].id,
		})

		await database.insert(users).values({
			fullName: 'Malak Ahmed',
			email: 'askmechannel561@gmail.com',
			phone: '+201050019402',
			username: 'Malak_Ahmed',
			gender: Gender.FEMALE,
			password: hashedPassword,
			roleId: superAdminRole[0].id,
		})
	}

	static async reset() {
		await DBReset(database, { users })
	}
}
