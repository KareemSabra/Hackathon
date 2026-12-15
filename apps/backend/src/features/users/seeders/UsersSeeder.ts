import { eq } from 'drizzle-orm'
import { reset as DBReset } from 'drizzle-seed'

import { users } from '../schemas/users'

import database from '@/core/database'
import { roles } from '@/features/roles/schemas/roles'

const adminEmail = 'admin@yourparts.com'

export default class UsersSeeder {
	/** Idempotent: ensures the single super admin exists and refreshes its credentials. */
	static async seed() {
		const [superAdminRole] = await database.select().from(roles).where(eq(roles.title, 'Super Admin'))

		if (!superAdminRole) {
			throw new Error('Run the roles seeder first')
		}

		const admin = {
			fullName: 'Admin',
			email: adminEmail,
			phone: '+201012345678',
			username: 'admin',
			verifiedAt: new Date(),
			password: await Bun.password.hash('Passw@rd01'),
			roleId: superAdminRole.id,
			isActive: true,
			deletedAt: null,
			updatedAt: new Date(),
		}

		const [existing] = await database.select({ id: users.id }).from(users).where(eq(users.email, adminEmail))

		if (existing) {
			await database.update(users).set(admin).where(eq(users.id, existing.id))
			return
		}

		await database.insert(users).values(admin)
	}

	static async reset() {
		await DBReset(database, { users })
	}
}
