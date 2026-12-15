import { and, eq, exists, ilike, inArray, or, sql, type SQL } from 'drizzle-orm'

import { LogReferenceType } from '../enums/LogReferenceType'
import { logs } from '../schemas/logs'
import type { Log, LogRecord } from '../types/Log'

import database from '@/core/database'
import { departments } from '@/features/departments/schemas/departments'
import { logFields } from '@/features/logFields/schemas/logFields'
import { requestComments } from '@/features/requestComments/schemas/requestComments'
import { requests } from '@/features/requests/schemas/requests'
import { roles } from '@/features/roles/schemas/roles'
import { users } from '@/features/users/schemas/users'

/** Snapshot keys (camelCase as stored, plus snake_case) that name the changed record. */
const SNAPSHOT_NAME_KEYS = ['title', 'name', 'fullName', 'full_name', 'email', 'code']

/** Escapes LIKE wildcards so the term is matched literally. */
function likePattern(term: string): string {
	return `%${term.replace(/[%\\_]/g, (character) => `\\${character}`)}%`
}

function requestLabel(request: { code: string | null; title: string | null }): string | null {
	const parts = [request.code, request.title].filter(Boolean)
	return parts.length > 0 ? parts.join(' · ') : null
}

export default class LogRecordsService {
	// ----------------------------------------------------------------------------------------------------
	// MARK: Search
	// ----------------------------------------------------------------------------------------------------

	/**
	 * Matches a log by (part of) its id or the changed record's id, by the actor's name or email,
	 * and by the changed record's name / code / title (current value or the one saved in the log).
	 */
	public static searchCondition(term: string): SQL | undefined {
		const pattern = likePattern(term.trim())

		return or(
			sql`${logs.id}::text ilike ${pattern}`,
			sql`${logs.referenceId}::text ilike ${pattern}`,
			// Actor
			exists(
				database
					.select({ id: users.id })
					.from(users)
					.where(and(eq(users.id, logs.userId), or(ilike(users.fullName, pattern), ilike(users.email, pattern))))
			),
			// Name saved in the log snapshot (also covers deleted records)
			exists(
				database
					.select({ id: logFields.id })
					.from(logFields)
					.where(
						and(
							or(eq(logFields.id, logs.oldValueId), eq(logFields.id, logs.newValueId)),
							or(...SNAPSHOT_NAME_KEYS.map((key) => sql`${logFields.field} ->> ${key} ilike ${pattern}`))
						)
					)
			),
			// Current name of the changed record
			inArray(
				logs.referenceId,
				database
					.select({ id: requests.id })
					.from(requests)
					.where(or(ilike(requests.code, pattern), ilike(requests.title, pattern)))
			),
			inArray(
				logs.referenceId,
				database
					.select({ id: requestComments.id })
					.from(requestComments)
					.innerJoin(requests, eq(requests.id, requestComments.requestId))
					.where(or(ilike(requests.code, pattern), ilike(requests.title, pattern)))
			),
			inArray(
				logs.referenceId,
				database
					.select({ id: users.id })
					.from(users)
					.where(or(ilike(users.fullName, pattern), ilike(users.email, pattern)))
			),
			inArray(
				logs.referenceId,
				database.select({ id: departments.id }).from(departments).where(ilike(departments.name, pattern))
			),
			inArray(logs.referenceId, database.select({ id: roles.id }).from(roles).where(ilike(roles.title, pattern)))
		)
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Record Labels
	// ----------------------------------------------------------------------------------------------------

	/**
	 * Attaches the current name of each changed record (e.g. `REQ-0001 · Printer broken`) to the logs.
	 * Deleted records are included; records that no longer exist keep `label: null`.
	 */
	public static async withRecords<T extends Log>(items: T[]): Promise<T[]> {
		const idsOf = (type: LogReferenceType) => [
			...new Set(
				items
					.filter((item) => item.referenceType === type && item.referenceId)
					.map((item) => item.referenceId as string)
			),
		]

		const requestIds = idsOf(LogReferenceType.Request)
		const commentIds = idsOf(LogReferenceType.RequestComment)
		const userIds = idsOf(LogReferenceType.User)
		const departmentIds = idsOf(LogReferenceType.Department)
		const roleIds = idsOf(LogReferenceType.Role)

		const [requestRows, commentRows, userRows, departmentRows, roleRows] = await Promise.all([
			requestIds.length > 0
				? database
						.select({ id: requests.id, code: requests.code, title: requests.title })
						.from(requests)
						.where(inArray(requests.id, requestIds))
				: [],
			commentIds.length > 0
				? database
						.select({ id: requestComments.id, requestId: requests.id, code: requests.code, title: requests.title })
						.from(requestComments)
						.innerJoin(requests, eq(requests.id, requestComments.requestId))
						.where(inArray(requestComments.id, commentIds))
				: [],
			userIds.length > 0
				? database
						.select({ id: users.id, fullName: users.fullName, email: users.email })
						.from(users)
						.where(inArray(users.id, userIds))
				: [],
			departmentIds.length > 0
				? database
						.select({ id: departments.id, name: departments.name })
						.from(departments)
						.where(inArray(departments.id, departmentIds))
				: [],
			roleIds.length > 0
				? database.select({ id: roles.id, title: roles.title }).from(roles).where(inArray(roles.id, roleIds))
				: [],
		])

		const records = new Map<string, LogRecord>()

		for (const row of requestRows) records.set(row.id, { label: requestLabel(row), requestId: row.id })
		for (const row of commentRows) records.set(row.id, { label: requestLabel(row), requestId: row.requestId })
		for (const row of userRows) records.set(row.id, { label: row.fullName || row.email, requestId: null })
		for (const row of departmentRows) records.set(row.id, { label: row.name, requestId: null })
		for (const row of roleRows) records.set(row.id, { label: row.title, requestId: null })

		return items.map((item) => ({
			...item,
			record: (item.referenceId && records.get(item.referenceId)) || { label: null, requestId: null },
		}))
	}
}
