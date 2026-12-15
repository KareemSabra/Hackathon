import { eq } from 'drizzle-orm'

import DepartmentHeadsService from '../services/DepartmentHeadsService'

import database from '@/core/database'
import { departments } from '@/features/departments/schemas/departments'
import { users } from '@/features/users/schemas/users'

/** Development accounts: a HOD, an employee and the Head of Technology, all verified. */
const devUsers = [
	{ fullName: 'Sales HOD', email: 'sales.hod@yourparts.com', isHod: true, isTechHead: false, isTech: false },
	{ fullName: 'Sales Employee', email: 'sales.employee@yourparts.com', isHod: false, isTechHead: false, isTech: false },
	{ fullName: 'Tech Head', email: 'tech.head@yourparts.com', isHod: false, isTechHead: true, isTech: false },
	{ fullName: 'Tech Member', email: 'tech.member@yourparts.com', isHod: false, isTechHead: false, isTech: true },
]

export default class DepartmentHeadsSeeder {
	static async seed() {
		const [department] = await database.select().from(departments).where(eq(departments.name, 'Commercial - Sales'))

		if (!department) {
			throw new Error('Run the departments seeder first')
		}

		const password = await Bun.password.hash('Aabb!122')

		for (const devUser of devUsers) {
			let [user] = await database.select().from(users).where(eq(users.email, devUser.email))

			if (!user) {
				[user] = await database
					.insert(users)
					.values({
						fullName: devUser.fullName,
						email: devUser.email,
						password,
						verifiedAt: new Date(),
						departmentId: department.id,
						isTechHead: devUser.isTechHead,
						isTech: devUser.isTech,
					})
					.returning()
			} else if (user.isTechHead !== devUser.isTechHead || user.isTech !== devUser.isTech) {
				await database
					.update(users)
					.set({ isTechHead: devUser.isTechHead, isTech: devUser.isTech })
					.where(eq(users.id, user.id))
			}

			if (devUser.isHod) {
				await DepartmentHeadsService.sync(user.id, [department.id])
			}
		}
	}
}
