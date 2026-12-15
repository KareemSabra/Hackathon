import { eq, gte, inArray, isNotNull, lte } from 'drizzle-orm'

import UsersPolicy from '../../policies/UsersPolicy'
import Users from '../../repositories/Users'
import { users } from '../../schemas/users'
import UsersSerializer from '../../serializers/dashboard/UsersSerializer'
import type { User } from '../../types/User'
import UsersValidator from '../../validators/dashboard/UsersValidator'

import { appConfig } from '@/config/appConfig'
import type { PaginatedResults } from '@/core/drizzle/types/PaginatedResults'
import BadRequestException from '@/core/exceptions/classes/BadRequestException'
import type { HTTPContext } from '@/core/http/types/HTTPContext'
import { LogAction } from '@/enums/Action'
import { AttachmentReferenceType } from '@/features/attachments/enums/AttachmentReferenceType'
import Attachments from '@/features/attachments/repositories/Attachments'
import DepartmentHeadsService from '@/features/departmentHeads/services/DepartmentHeadsService'
import { LogReferenceType } from '@/features/logs/enums/LogReferenceType'
import LogService from '@/features/logs/services/LogService'
import Roles from '@/features/roles/repositories/Roles'
import { roles } from '@/features/roles/schemas/roles'

export default class UsersController {
	// ------------------------------------------------------------
	// MARK: List Users
	// ------------------------------------------------------------
	public static async index({ response, validator, serializer, bouncer }: HTTPContext) {
		await bouncer.authorize(UsersPolicy, 'canList')

		const query = await validator.validateQuery(UsersValidator, 'list')

		const fetchedUsers: PaginatedResults<User> = await Users.paginateAll({
			filters: [
				query.role_ids ? inArray(users.roleId, query.role_ids) : undefined,
				query.department_id ? eq(users.departmentId, query.department_id) : undefined,
				query.is_active === undefined ? undefined : eq(users.isActive, query.is_active),
				query.is_verified === undefined ? undefined : isNotNull(users.verifiedAt),
				query.from_date ? gte(users.createdAt, new Date(query.from_date)) : undefined,
				query.to_date ? lte(users.createdAt, new Date(query.to_date)) : undefined,
			],
			orderBy: [
				{
					column: query.sort_by ?? appConfig.database.sortBy,
					direction: query.order_by ?? appConfig.database.orderBy,
				},
			],
			search: {
				columns: [
					{ column: users.fullName },
					{ column: users.email },
					{ column: users.username },
					{ column: users.phone },
					{ column: roles.title, relation: { table: roles, foreignKey: users.roleId } },
				],
				value: query.search,
			},
			page: query.page,
			perPage: query.per_page,
		})

		return response.ok(await serializer.serializePaginated(UsersSerializer, 'brief', fetchedUsers))
	}

	// ------------------------------------------------------------
	// MARK: Fetch User
	// ------------------------------------------------------------
	public static async show({ response, validator, serializer, i18n, bouncer }: HTTPContext) {
		await bouncer.authorize(UsersPolicy, 'canShow')

		const params = await validator.validateParam(UsersValidator, 'show')

		const user: User = await Users.findOrFail(params.id, {
			message: i18n.t('users.User_Not_Found_Message'),
		})

		return response.ok(await serializer.serializeOne(UsersSerializer, 'full', user))
	}

	// ------------------------------------------------------------
	// MARK: Create User
	// ------------------------------------------------------------
	public static async create({ response, validator, serializer, authUser, bouncer, i18n }: HTTPContext) {
		await bouncer.authorize(UsersPolicy, 'canCreate')

		const body = await validator.validateBody(UsersValidator, 'create')

		const hashedPassword = await Bun.password.hash(body.password)
		const roleId = await UsersController.resolveRoleId(body.is_super_admin ?? false, i18n)

		const user = await Users.create({
			fullName: body.full_name,
			email: body.email,
			phone: body.phone,
			password: hashedPassword,
			isActive: body.is_active,
			roleId,
			departmentId: body.department_id,
			gender: body.gender,
		})

		if (body.avatar_id) {
			await Attachments.update(body.avatar_id, {
				referenceId: user.id,
				referenceType: AttachmentReferenceType.Avatars,
			})
		}

		if (body.head_department_ids) {
			await DepartmentHeadsService.sync(user.id, body.head_department_ids)
		}

		await LogService.logCreate<User>({
			referenceId: user.id,
			referenceType: LogReferenceType.User,
			userId: await authUser.userId,
			action: LogAction.Create,
			newValue: user,
		})

		return response.created(await serializer.serializeOne(UsersSerializer, 'upserted', user))
	}

	// ------------------------------------------------------------
	// MARK: Update User
	// ------------------------------------------------------------
	public static async update({ response, validator, serializer, authUser, bouncer, i18n }: HTTPContext) {
		await bouncer.authorize(UsersPolicy, 'canUpdate')

		const params = await validator.validateParam(UsersValidator, 'show')
		const body = await validator.validateBody(UsersValidator, 'update')

		const hashedPassword = body.password ? await Bun.password.hash(body.password) : undefined

		const oldUser = await Users.findOrFail(params.id)

		// Admins cannot remove their own full access and lock themselves out.
		if (body.is_super_admin === false && params.id === (await authUser.userId)) {
			return response.badRequest({ message: i18n.t('users.You_Cannot_Remove_Your_Own_Admin_Access_Message') })
		}

		const roleId =
			body.is_super_admin === undefined
				? undefined
				: await UsersController.resolveRoleId(body.is_super_admin, i18n)

		const user = await Users.update(params.id, {
			fullName: body.full_name,
			email: body.email,
			phone: body.phone,
			password: hashedPassword,
			roleId,
			departmentId: body.department_id,
			gender: body.gender,
		})

		if (body.avatar_id) {
			await Attachments.update(body.avatar_id, {
				referenceId: user.id,
				referenceType: AttachmentReferenceType.Avatars,
			})
		}

		if (body.head_department_ids) {
			await DepartmentHeadsService.sync(user.id, body.head_department_ids)
		}

		await LogService.logUpdate<User>({
			referenceId: user.id,
			referenceType: LogReferenceType.User,
			userId: await authUser.userId,
			action: LogAction.Update,
			oldValue: oldUser,
			newValue: user,
		})

		return response.ok(await serializer.serializeOne(UsersSerializer, 'upserted', user))
	}

	// ------------------------------------------------------------
	// MARK: Delete User
	// ------------------------------------------------------------
	public static async delete({ response, validator, i18n, authUser, bouncer }: HTTPContext) {
		await bouncer.authorize(UsersPolicy, 'canDelete')

		const params = await validator.validateParam(UsersValidator, 'show')

		const user: User = await Users.findOrFail(params.id)

		await Users.softDelete(user.id)

		await LogService.logDelete({
			referenceId: user.id,
			referenceType: LogReferenceType.User,
			userId: await authUser.userId,
			action: LogAction.Delete,
			oldValue: user,
		})

		return response.ok({ message: i18n.t('users.User_Deleted_Successfully_Message') })
	}

	// ------------------------------------------------------------
	// MARK: Deactivate User
	// ------------------------------------------------------------
	public static async deactivate({ response, validator, authUser, i18n, bouncer }: HTTPContext) {
		await bouncer.authorize(UsersPolicy, 'canDeactivate')

		const params = await validator.validateParam(UsersValidator, 'show')

		if (params.id === (await authUser.userId)) {
			return response.badRequest({ message: i18n.t('users.You_Cannot_Deactivate_Yourself_Message') })
		}

		const user: User = await Users.findOrFail(params.id)

		if (!user.isActive) {
			return response.badRequest({ message: i18n.t('users.User_Already_Deactivated_Message') })
		}

		const updatedUser = await Users.update(user.id, { isActive: false })

		await LogService.logUpdate<User>({
			referenceId: user.id,
			referenceType: LogReferenceType.User,
			userId: await authUser.userId,
			action: LogAction.Deactivate,
			oldValue: user,
			newValue: updatedUser,
		})

		return response.ok({ message: i18n.t('users.User_Deactivated_Successfully_Message') })
	}

	// ------------------------------------------------------------
	// MARK: Activate User
	// ------------------------------------------------------------
	public static async activate({ response, validator, i18n, authUser, bouncer }: HTTPContext) {
		await bouncer.authorize(UsersPolicy, 'canActivate')

		const params = await validator.validateParam(UsersValidator, 'show')

		const user: User = await Users.findOrFail(params.id)

		if (user.isActive) {
			return response.badRequest({ message: i18n.t('users.User_Already_Activated_Message') })
		}

		const updatedUser = await Users.update(user.id, { isActive: true })

		await LogService.logUpdate<User>({
			referenceId: user.id,
			referenceType: LogReferenceType.User,
			userId: await authUser.userId,
			action: LogAction.Activate,
			oldValue: user,
			newValue: updatedUser,
		})

		return response.ok({ message: i18n.t('users.User_Activated_Successfully_Message') })
	}

	// ------------------------------------------------------------
	// MARK: Helpers
	// ------------------------------------------------------------
	/** The full-access (super admin) role for super admins, `null` (no role) for everyone else. */
	private static async resolveRoleId(isSuperAdmin: boolean, i18n: HTTPContext['i18n']): Promise<string | null> {
		if (!isSuperAdmin) return null

		const superAdminRole = await Roles.findFirst({
			filters: [eq(roles.hasFullAccess, true), eq(roles.isActive, true)],
			withBasePreload: false,
		})

		if (!superAdminRole) {
			throw new BadRequestException({ message: i18n.t('users.Super_Admin_Role_Not_Found_Message'), error: undefined })
		}

		return superAdminRole.id
	}
}
