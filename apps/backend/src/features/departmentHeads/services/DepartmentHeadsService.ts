import { and, eq, inArray, notInArray } from 'drizzle-orm'
import { uuidv7 } from 'uuidv7'

import { departmentHeads } from '../schemas/departmentHeads'

import database from '@/core/database'

export default class DepartmentHeadsService {
	/** Makes `userId` the head (HOD) of exactly `departmentIds`. Hard deletes, because the pair is unique. */
	static async sync(userId: string, departmentIds: string[]) {
		if (departmentIds.length === 0) {
			await database.delete(departmentHeads).where(eq(departmentHeads.userId, userId))
			return
		}

		await database
			.delete(departmentHeads)
			.where(and(eq(departmentHeads.userId, userId), notInArray(departmentHeads.departmentId, departmentIds)))

		const existing = await database
			.select({ departmentId: departmentHeads.departmentId })
			.from(departmentHeads)
			.where(and(eq(departmentHeads.userId, userId), inArray(departmentHeads.departmentId, departmentIds)))

		const existingIds = new Set(existing.map((row) => row.departmentId))
		const missing = departmentIds.filter((id) => !existingIds.has(id))

		if (missing.length > 0) {
			await database
				.insert(departmentHeads)
				.values(missing.map((departmentId) => ({ id: uuidv7(), userId, departmentId })))
		}
	}

	/** Makes exactly `userIds` the heads (HODs) of `departmentId`. Hard deletes, because the pair is unique. */
	static async syncDepartment(departmentId: string, userIds: string[]) {
		if (userIds.length === 0) {
			await database.delete(departmentHeads).where(eq(departmentHeads.departmentId, departmentId))
			return
		}

		await database
			.delete(departmentHeads)
			.where(and(eq(departmentHeads.departmentId, departmentId), notInArray(departmentHeads.userId, userIds)))

		const existing = await database
			.select({ userId: departmentHeads.userId })
			.from(departmentHeads)
			.where(and(eq(departmentHeads.departmentId, departmentId), inArray(departmentHeads.userId, userIds)))

		const existingIds = new Set(existing.map((row) => row.userId))
		const missing = userIds.filter((id) => !existingIds.has(id))

		if (missing.length > 0) {
			await database
				.insert(departmentHeads)
				.values(missing.map((userId) => ({ id: uuidv7(), userId, departmentId })))
		}
	}
}
