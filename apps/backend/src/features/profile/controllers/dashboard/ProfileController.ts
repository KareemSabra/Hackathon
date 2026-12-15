import { eq } from 'drizzle-orm'

import ProfileValidator from '../../validators/dashboard/ProfileValidator'

import type { HTTPContext } from '@/core/http/types/HTTPContext'
import { AttachmentReferenceType } from '@/features/attachments/enums/AttachmentReferenceType'
import Attachments from '@/features/attachments/repositories/Attachments'
import PermissionsSerializer from '@/features/permissions/serializers/dashboard/PermissionsSerializer'
import type { Permission } from '@/features/permissions/types/Permission'
import RolePermissions from '@/features/rolePermissions/repositories/RolePermissions'
import { rolePermissions } from '@/features/rolePermissions/schemas/rolePermissions'
import type { RolePermission } from '@/features/rolePermissions/types/RolePermission'
import Users from '@/features/users/repositories/Users'
import UsersSerializer from '@/features/users/serializers/dashboard/UsersSerializer'

export default class AuthenticationController {
	// ----------------------------------------------------------------------------------------------------
	// MARK: Show Profile
	// ----------------------------------------------------------------------------------------------------
	public static async show({ response, authUser, i18n, serializer }: HTTPContext) {
		const user = await authUser.getUser()

		if (!user) {
			return response.notFound({
				message: i18n.t('profile.User_Not_Found'),
			})
		}

		return response.ok(await serializer.serializeOne(UsersSerializer, 'full', user))
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Update Profile
	// ----------------------------------------------------------------------------------------------------
	public static async update({ response, authUser, validator, serializer }: HTTPContext) {
		const body = await validator.validateBody(ProfileValidator, 'update')

		const user = await authUser.getUser()

		await Users.update(user!.id, {
			fullName: body.full_name,
			email: body.email,
			phone: body.phone,
			username: body.username,
		})

		if (body.avatar_id) {
			await Attachments.update(body.avatar_id, {
				referenceId: user!.id,
				referenceType: AttachmentReferenceType.Avatars,
			})
		}

		const updatedUser = await authUser.getUser({})

		return response.ok(await serializer.serializeOne(UsersSerializer, 'full', updatedUser))
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Change Password
	// ----------------------------------------------------------------------------------------------------
	public static async changePassword({ response, authUser, validator, i18n }: HTTPContext) {
		const body = await validator.validateBody(ProfileValidator, 'changePassword')

		const user = await authUser.getUser()

		const isValidPassword = await Bun.password.verify(body.current_password, user!.password ?? '')

		if (!isValidPassword) {
			return response.badRequest({
				message: i18n.t('profile.Current_Password_Is_Incorrect'),
			})
		}

		const hashedNewPassword = await Bun.password.hash(body.new_password)

		if (body.current_password === body.new_password) {
			return response.badRequest({
				message: i18n.t('profile.New_Password_Is_Same_As_Current_Password'),
			})
		}

		await Users.update(user!.id, {
			password: hashedNewPassword,
		})

		return response.ok({
			message: i18n.t('profile.Password_Changed_Successfully'),
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Get Permissions
	// ----------------------------------------------------------------------------------------------------
	public static async permissions({ response, authUser, serializer, i18n }: HTTPContext) {
		const userRole = await authUser.getUserRole()

		if (!userRole) {
			return response.notFound({
				message: i18n.t('profile.User_Not_Found'),
			})
		}

		const fetchedRolePermissions: RolePermission[] = await RolePermissions.findAll({
			filters: [eq(rolePermissions.roleId, userRole.id)],
			preload: {
				permission: true,
			},
		})

		const extractedPermissions: Permission[] = fetchedRolePermissions
			.map((rolePermission) => rolePermission.permission)
			.filter((permission) => permission !== undefined)

		return response.ok(await serializer.serializeMany(PermissionsSerializer, 'brief', extractedPermissions))
	}
}
