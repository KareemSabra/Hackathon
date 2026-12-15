import { and, count, isNull, asc } from 'drizzle-orm'

import { AccessLevel } from '../../enums/AccessLevel'
import AccessService from '../../services/AccessService'
import AccessValidator from '../../validators/dashboard/AccessValidator'

import database from '@/core/database'
import type { HTTPContext } from '@/core/http/types/HTTPContext'
import { LogAction } from '@/enums/Action'
import DepartmentHeadsService from '@/features/departmentHeads/services/DepartmentHeadsService'
import { departments } from '@/features/departments/schemas/departments'
import { LogReferenceType } from '@/features/logs/enums/LogReferenceType'
import LogService from '@/features/logs/services/LogService'
import Users from '@/features/users/repositories/Users'
import { users } from '@/features/users/schemas/users'
import UsersSerializer from '@/features/users/serializers/dashboard/UsersSerializer'
import type { User } from '@/features/users/types/User'

export default class AccessController {
	// ----------------------------------------------------------------------------------------------------
	// MARK: My Access (what the signed-in user may see and do)
	// ----------------------------------------------------------------------------------------------------
	public static async me({ response, authUser }: HTTPContext) {
		const access = await AccessService.resolve(authUser)

		return response.ok({
			data: {
				user_id: access.user.id,
				level: access.level,
				is_super_admin: access.isFullAccess,
				is_department_head: access.headedDepartmentIds.length > 0,
				department_id: access.user.departmentId,
				headed_department_ids: access.headedDepartmentIds,
			},
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Overview (super admin): users per level and the heads of every department
	// ----------------------------------------------------------------------------------------------------
	public static async overview({ response, authUser, i18n }: HTTPContext) {
		await AccessService.requireSuperAdmin(authUser, i18n)

		const countLevel = async (level: AccessLevel) => {
			const [row] = await database
				.select({ value: count() })
				.from(users)
				.where(and(isNull(users.deletedAt), AccessService.levelFilter(level)))

			return row?.value ?? 0
		}

		const [superAdmins, departmentHeads, regularUsers] = await Promise.all([
			countLevel(AccessLevel.SuperAdmin),
			countLevel(AccessLevel.DepartmentHead),
			countLevel(AccessLevel.User),
		])

		const allDepartments = await database.query.departments.findMany({
			where: isNull(departments.deletedAt),
			orderBy: [asc(departments.name)],
			with: { heads: { with: { user: true } } },
		})

		return response.ok({
			data: {
				counts: {
					[AccessLevel.SuperAdmin]: superAdmins,
					[AccessLevel.DepartmentHead]: departmentHeads,
					[AccessLevel.User]: regularUsers,
				},
				departments: allDepartments.map((department) => ({
					id: department.id,
					name: department.name,
					is_active: department.isActive,
					heads: department.heads
						.filter((head) => head.user && !head.user.deletedAt)
						.map((head) => ({
							id: head.user.id,
							full_name: head.user.fullName,
							email: head.user.email,
						})),
				})),
			},
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Change a user's access level (super admin)
	// ----------------------------------------------------------------------------------------------------
	public static async updateLevel({ response, authUser, i18n, validator, serializer }: HTTPContext) {
		const access = await AccessService.requireSuperAdmin(authUser, i18n)
		const params = await validator.validateParam(AccessValidator, 'user')
		const body = await validator.validateBody(AccessValidator, 'updateLevel')

		const oldUser: User = await Users.findOrFail(params.id, {
			message: i18n.t('users.User_Not_Found_Message'),
		})

		// Super admins cannot lower their own level and lock themselves out.
		if (params.id === access.user.id && body.level !== AccessLevel.SuperAdmin) {
			return response.badRequest({ message: i18n.t('access.Cannot_Lower_Own_Level_Message') })
		}

		switch (body.level) {
			case AccessLevel.SuperAdmin: {
				await Users.update(params.id, { roleId: await AccessService.superAdminRoleId(i18n) })
				if (body.head_department_ids) await DepartmentHeadsService.sync(params.id, body.head_department_ids)
				break
			}
			case AccessLevel.DepartmentHead: {
				await Users.update(params.id, { roleId: null })
				await DepartmentHeadsService.sync(params.id, body.head_department_ids ?? [])
				break
			}
			default: {
				await Users.update(params.id, { roleId: null })
				await DepartmentHeadsService.sync(params.id, [])
			}
		}

		const user: User = await Users.findOrFail(params.id)

		await LogService.logUpdate<User>({
			referenceId: user.id,
			referenceType: LogReferenceType.User,
			userId: access.user.id,
			action: LogAction.Update,
			oldValue: oldUser,
			newValue: user,
		})

		return response.ok({
			message: i18n.t('access.Level_Updated_Successfully_Message'),
			data: await serializer.serializeOne(UsersSerializer, 'brief', user),
		})
	}
}
