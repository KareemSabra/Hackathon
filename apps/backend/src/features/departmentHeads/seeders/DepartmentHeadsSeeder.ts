import { eq } from 'drizzle-orm'

import DepartmentHeadsService from '../services/DepartmentHeadsService'

import database from '@/core/database'
import { departments } from '@/features/departments/schemas/departments'
import { users } from '@/features/users/schemas/users'

type DevAccount = {
	fullName: string
	email: string
	isHod: boolean
}

type DevDepartment = {
	name: string
	password: string
	/** Re-apply the password on every seed so the account can be used for manual testing. */
	resetPassword: boolean
	users: DevAccount[]
}

/** Development accounts used to try department routing by hand. */
const devDepartments: DevDepartment[] = [
	{
		name: 'Commercial - Sales',
		password: 'Aabb!122',
		resetPassword: false,
		users: [
			{ fullName: 'Sales HOD', email: 'sales.hod@yourparts.com', isHod: true },
			{ fullName: 'Sales Employee', email: 'sales.employee@yourparts.com', isHod: false },
		],
	},
	{
		name: 'IT',
		password: 'Password1!',
		resetPassword: true,
		users: [
			{ fullName: 'Kariman Mostafa', email: 'kariman.mostafa@yourparts.com', isHod: true },
			{ fullName: 'Nabil Mohamed', email: 'nabil.mohamed@yourparts.com', isHod: false },
		],
	},
]

export default class DepartmentHeadsSeeder {
	static async seed() {
		for (const group of devDepartments) {
			const [department] = await database.select().from(departments).where(eq(departments.name, group.name))

			if (!department) {
				throw new Error(`Run the departments seeder first (missing "${group.name}")`)
			}

			const password = await Bun.password.hash(group.password)
			let headId: string | null = null

			for (const devUser of group.users) {
				let [user] = await database.select().from(users).where(eq(users.email, devUser.email))

				if (!user) {
					;[user] = await database
						.insert(users)
						.values({
							fullName: devUser.fullName,
							email: devUser.email,
							password,
							verifiedAt: new Date(),
							isActive: true,
							departmentId: department.id,
						})
						.returning()
				} else if (group.resetPassword) {
					;[user] = await database
						.update(users)
						.set({
							fullName: devUser.fullName,
							password,
							departmentId: department.id,
							verifiedAt: user.verifiedAt ?? new Date(),
							isActive: true,
							deletedAt: null,
							updatedAt: new Date(),
						})
						.where(eq(users.id, user.id))
						.returning()
				}

				if (devUser.isHod) {
					await DepartmentHeadsService.sync(user.id, [department.id])
					headId = user.id
				}
			}

			if (headId) {
				await database
					.update(departments)
					.set({ headId, updatedAt: new Date() })
					.where(eq(departments.id, department.id))
			}
		}
	}
}
