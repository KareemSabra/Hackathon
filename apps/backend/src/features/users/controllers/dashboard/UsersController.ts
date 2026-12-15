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
import AccessService from '@/features/access/services/AccessService'
import { AttachmentReferenceType } from '@/features/attachments/enums/AttachmentReferenceType'
import Attachments from '@/features/attachments/repositories/Attachments'
import AuthenticationService from '@/features/authentication/services/AuthenticationService'
import DepartmentHeadsService from '@/features/departmentHeads/services/DepartmentHeadsService'
import { LogReferenceType } from '@/features/logs/enums/LogReferenceType'
import LogService from '@/features/logs/services/LogService'
import { roles } from '@/features/roles/schemas/roles'

export default class UsersController {
	// ------------------------------------------------------------
	// MARK: List Users
	// ------------------------------------------------------------
	public static async index({ response, validator, serializer, bouncer, authUser }: HTTPContext) {
		await bouncer.authorize(UsersPolicy, 'canList')

		const query = await validator.validateQuery(UsersValidator, 'list')
		const access = await AccessService.resolve(authUser)

		const fetchedUsers: PaginatedResults<User> = await Users.paginateAll({
			filters: [
				// Super admins see everyone, department heads their departments, users only themselves.
				AccessService.usersScope(access),
				AccessService.levelFilter(query.access_level),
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
	public static async show({ response, validator, serializer, i18n, bouncer, authUser }: HTTPContext) {
		await bouncer.authorize(UsersPolicy, 'canShow')

		const params = await validator.validateParam(UsersValidator, 'show')
		const access = await AccessService.resolve(authUser)

		// Users outside the caller's scope are reported as not found.
		const user: User = await Users.findOrFail(params.id, {
			filters: [AccessService.usersScope(access)],
			message: i18n.t('users.User_Not_Found_Message'),
		})

		return response.ok(await serializer.serializeOne(UsersSerializer, 'full', user))
	}

	// ------------------------------------------------------------
	// MARK: Create User
	// ------------------------------------------------------------
	public static async create({ response, validator, serializer, authUser, bouncer, i18n, env, logger }: HTTPContext) {
		await bouncer.authorize(UsersPolicy, 'canCreate')

		const body = await validator.validateBody(UsersValidator, 'create')

		const roleId = body.is_super_admin ? await AccessService.superAdminRoleId(i18n) : null

		const user = await Users.create({
			fullName: body.full_name,
			email: body.email,
			phone: body.phone,
			// No password: the user creates it from the emailed link on their first sign in.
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

		const invitationSent = await UsersController.sendInvitation(user, { i18n, env, logger })

		return response.created({
			...(await serializer.serializeOne(UsersSerializer, 'upserted', user)),
			invitation_sent: invitationSent,
		})
	}

	// ------------------------------------------------------------
	// MARK: Update User
	// ------------------------------------------------------------
	public static async update({ response, validator, serializer, authUser, bouncer, i18n }: HTTPContext) {
		await bouncer.authorize(UsersPolicy, 'canUpdate')

		const params = await validator.validateParam(UsersValidator, 'show')
		const body = await validator.validateBody(UsersValidator, 'update')

		const oldUser = await Users.findOrFail(params.id)

		// Admins cannot remove their own full access and lock themselves out.
		if (body.is_super_admin === false && params.id === (await authUser.userId)) {
			return response.badRequest({ message: i18n.t('users.You_Cannot_Remove_Your_Own_Admin_Access_Message') })
		}

		// Omitted: keep the current role; true: the full-access role; false: no role.
		let roleId: string | null | undefined
		if (body.is_super_admin !== undefined) {
			roleId = body.is_super_admin ? await AccessService.superAdminRoleId(i18n) : null
		}

		const user = await Users.update(params.id, {
			fullName: body.full_name,
			email: body.email,
			phone: body.phone,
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
	// MARK: Resend Invitation (the link to create the password)
	// ------------------------------------------------------------
	public static async resendInvitation({ response, validator, i18n, bouncer, authUser, env, logger }: HTTPContext) {
		await bouncer.authorize(UsersPolicy, 'canCreate')

		const params = await validator.validateParam(UsersValidator, 'show')
		const access = await AccessService.resolve(authUser)

		const user: User = await Users.findOrFail(params.id, {
			filters: [AccessService.usersScope(access)],
			message: i18n.t('users.User_Not_Found_Message'),
		})

		if (user.password && user.verifiedAt) {
			throw new BadRequestException({ message: i18n.t('users.Invitation_Already_Accepted_Message'), error: undefined })
		}

		if (!user.isActive) {
			throw new BadRequestException({ message: i18n.t('auth.User_Deactivated_Message'), error: undefined })
		}

		// Refuses a new link while the previous one was sent less than a minute ago.
		await AuthenticationService.assertCanSendVerificationLink(user, i18n)
		await AuthenticationService.sendActivationEmail({ user, i18n, env, logger, invited: true })

		return response.ok({ message: i18n.t('users.Invitation_Sent_Message') })
	}

	// ------------------------------------------------------------
	// MARK: Helpers
	// ------------------------------------------------------------
	/** Emails the new user the link to create their password. A mail failure does not undo the creation. */
	private static async sendInvitation(
		user: User,
		{ i18n, env, logger }: Pick<HTTPContext, 'i18n' | 'env' | 'logger'>
	): Promise<boolean> {
		try {
			await AuthenticationService.sendActivationEmail({ user, i18n, env, logger, invited: true })
			return true
		} catch (error) {
			logger.error(`Could not send the invitation to ${user.email}: ${String(error)}`)
			return false
		}
	}
}
