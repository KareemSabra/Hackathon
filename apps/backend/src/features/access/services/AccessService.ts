import { and, eq, inArray, isNull, notInArray, or, type SQL, type SQLWrapper, sql } from 'drizzle-orm'

import { AccessLevel } from '../enums/AccessLevel'
import type { AccessContext } from '../types/AccessContext'

import type UserAuthentication from '@/core/authentication/UserAuthentication'
import database from '@/core/database'
import BadRequestException from '@/core/exceptions/classes/BadRequestException'
import ForbiddenException from '@/core/exceptions/classes/ForbiddenException'
import type I18N from '@/core/i18n'
import { departmentHeads } from '@/features/departmentHeads/schemas/departmentHeads'
import { departments } from '@/features/departments/schemas/departments'
import { LogReferenceType } from '@/features/logs/enums/LogReferenceType'
import { logs } from '@/features/logs/schemas/logs'
import { requestComments } from '@/features/requestComments/schemas/requestComments'
import { requests } from '@/features/requests/schemas/requests'
import { roles } from '@/features/roles/schemas/roles'
import { users } from '@/features/users/schemas/users'
import type { User } from '@/features/users/types/User'

const accessCache = new WeakMap<UserAuthentication, Promise<AccessContext>>()

/** Matches nothing: used when a user may not see any row (e.g. a user without a department). */
const nothing = sql`false`

export default class AccessService {
	// ----------------------------------------------------------------------------------------------------
	// MARK: Levels
	// ----------------------------------------------------------------------------------------------------
	/** The access level of a user loaded with its `role` and `headOfDepartments` (the users base preload). */
	static levelOf(user: Pick<User, 'role' | 'headOfDepartments'>): AccessLevel {
		if (user.role?.hasFullAccess) return AccessLevel.SuperAdmin
		if ((user.headOfDepartments ?? []).length > 0) return AccessLevel.DepartmentHead
		return AccessLevel.User
	}

	/** Resolves the access of the authenticated user. Cached per HTTP request. */
	static resolve(authUser: UserAuthentication): Promise<AccessContext> {
		let access = accessCache.get(authUser)

		if (!access) {
			access = (async () => {
				const user = (await authUser.getUser()) as User

				return {
					user,
					level: this.levelOf(user),
					isFullAccess: Boolean(user.role?.hasFullAccess),
					headedDepartmentIds: (user.headOfDepartments ?? []).map((head) => head.departmentId),
					isTechHead: Boolean(user.isTechHead),
					isTech: Boolean(user.isTech),
				}
			})()

			accessCache.set(authUser, access)
		}

		return access
	}

	/** Throws 403 unless the authenticated user is a super admin. */
	static async requireSuperAdmin(authUser: UserAuthentication, i18n: I18N): Promise<AccessContext> {
		const access = await this.resolve(authUser)

		if (!access.isFullAccess) {
			throw new ForbiddenException({
				message: i18n.t('exceptions.Forbidden_Exception_Message'),
				error: 'ERROR_ACCESS_FORBIDDEN',
			})
		}

		return access
	}

	/** The id of the active full-access (super admin) role; 400 when there is none. */
	static async superAdminRoleId(i18n: I18N): Promise<string> {
		const [role] = await database
			.select({ id: roles.id })
			.from(roles)
			.where(and(eq(roles.hasFullAccess, true), eq(roles.isActive, true), isNull(roles.deletedAt)))
			.limit(1)

		if (!role) {
			throw new BadRequestException({
				message: i18n.t('access.Super_Admin_Role_Not_Found_Message'),
				error: undefined,
			})
		}

		return role.id
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Scopes
	// ----------------------------------------------------------------------------------------------------
	/** Users visible to `access`: all (super admin), their departments' members and themselves (head), themselves (user). */
	static usersScope(access: AccessContext): SQL | undefined {
		const me = eq(users.id, access.user.id)

		switch (access.level) {
			case AccessLevel.SuperAdmin: {
				return undefined
			}
			case AccessLevel.DepartmentHead: {
				return or(me, inArray(users.departmentId, access.headedDepartmentIds))
			}
			default: {
				return me
			}
		}
	}

	/** Departments visible to `access`: all (super admin), the headed ones and their own (head), their own (user). */
	static departmentsScope(access: AccessContext): SQL | undefined {
		if (access.level === AccessLevel.SuperAdmin) return undefined

		const ids = new Set<string>(access.level === AccessLevel.DepartmentHead ? access.headedDepartmentIds : [])
		if (access.user.departmentId) ids.add(access.user.departmentId)

		return ids.size > 0 ? inArray(departments.id, [...ids]) : nothing
	}

	/**
	 * Audit log entries visible to `access`: all (super admin), those about the headed departments (head), none (user).
	 * "About a department" means the department itself, its members and its requests (with their comments).
	 */
	static logsScope(access: AccessContext): SQL | undefined {
		switch (access.level) {
			case AccessLevel.SuperAdmin: {
				return undefined
			}
			case AccessLevel.DepartmentHead: {
				const departmentIds = access.headedDepartmentIds

				if (departmentIds.length === 0) return nothing

				const of = (type: LogReferenceType, ids: string[] | SQLWrapper) =>
					and(eq(logs.referenceType, type), inArray(logs.referenceId, ids as never))

				const departmentRequests = database
					.select({ id: requests.id })
					.from(requests)
					.where(inArray(requests.departmentId, departmentIds))

				return or(
					of(LogReferenceType.Department, departmentIds),
					of(
						LogReferenceType.User,
						database.select({ id: users.id }).from(users).where(inArray(users.departmentId, departmentIds))
					),
					of(LogReferenceType.Request, departmentRequests),
					of(
						LogReferenceType.RequestComment,
						database
							.select({ id: requestComments.id })
							.from(requestComments)
							.where(inArray(requestComments.requestId, departmentRequests))
					)
				)
			}
			default: {
				return nothing
			}
		}
	}

	/** Filters users by access level (used by the users list `access_level` filter). */
	static levelFilter(level: AccessLevel | undefined): SQL | undefined {
		if (!level) return undefined

		const fullAccessRoles = database.select({ id: roles.id }).from(roles).where(eq(roles.hasFullAccess, true))
		const heads = database.select({ id: departmentHeads.userId }).from(departmentHeads)

		const isSuperAdmin = inArray(users.roleId, fullAccessRoles)
		const isNotSuperAdmin = or(isNull(users.roleId), notInArray(users.roleId, fullAccessRoles))

		switch (level) {
			case AccessLevel.SuperAdmin: {
				return isSuperAdmin
			}
			case AccessLevel.DepartmentHead: {
				return and(isNotSuperAdmin, inArray(users.id, heads))
			}
			default: {
				return and(isNotSuperAdmin, notInArray(users.id, heads))
			}
		}
	}
}
