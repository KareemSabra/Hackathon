import { eq, notInArray } from 'drizzle-orm'

import RolesPolicy from '../../policies/RolesPolicy'
import Roles from '../../repositories/Roles'
import { roles } from '../../schemas/roles'
import RolesSerializer from '../../serializers/dashboard/RolesSerializer'
import type { Role } from '../../types/Role'
import RolesValidator from '../../validators/dashboard/RolesValidator'

import { appConfig } from '@/config/appConfig'
import type { PaginatedResults } from '@/core/drizzle/types/PaginatedResults'
import type { HTTPContext } from '@/core/http/types/HTTPContext'
import { LogAction } from '@/enums/Action'
import { LogReferenceType } from '@/features/logs/enums/LogReferenceType'
import LogService from '@/features/logs/services/LogService'
import RolePermissions from '@/features/rolePermissions/repositories/RolePermissions'
import { rolePermissions } from '@/features/rolePermissions/schemas/rolePermissions'

export default class RolesController {
	// ----------------------------------------------------------------------------------------------------
	// MARK: List Roles
	// ----------------------------------------------------------------------------------------------------
	public static async index({ response, validator, serializer, bouncer }: HTTPContext) {
		await bouncer.authorize(RolesPolicy, 'canList')
		const query = await validator.validateQuery(RolesValidator, 'list')
		const hasFullAccess = query.has_full_access
		const isActive = query.is_active

		const fetchedRoles: PaginatedResults<Role> = await Roles.paginateAll({
			filters: [
				hasFullAccess === undefined ? undefined : eq(roles.hasFullAccess, hasFullAccess),
				isActive === undefined ? undefined : eq(roles.isActive, isActive),
			],
			orderBy: [
				{
					column: query.sort_by ?? appConfig.database.sortBy,
					direction: query.order_by ?? appConfig.database.orderBy,
				},
			],
			search: { columns: [{ column: roles.title }], value: query.search },
			page: query.page,
			perPage: query.per_page,
		})

		return response.ok(await serializer.serializePaginated(RolesSerializer, 'brief', fetchedRoles))
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Show Roles
	// ----------------------------------------------------------------------------------------------------
	public static async show({ response, validator, serializer, i18n, bouncer }: HTTPContext) {
		await bouncer.authorize(RolesPolicy, 'canShow')
		const params = await validator.validateParam(RolesValidator, 'show')

		const role: Role = await Roles.findOrFail(params.id, {
			message: i18n.t('roles.Role_Not_Found_Message'),
		})

		return response.ok(await serializer.serializeOne(RolesSerializer, 'full', role))
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Create Roles
	// ----------------------------------------------------------------------------------------------------
	public static async create({ response, validator, serializer, authUser, bouncer }: HTTPContext) {
		await bouncer.authorize(RolesPolicy, 'canCreate')
		const body = await validator.validateBody(RolesValidator, 'create')

		const role = await Roles.create({
			title: body.title,
			isActive: body.is_active,
			hasFullAccess: body.has_full_access,
		})

		await LogService.logCreate<Role>({
			referenceId: role.id,
			referenceType: LogReferenceType.Role,
			userId: await authUser.userId,
			action: LogAction.Create,
			newValue: role,
		})

		// add permissions to role permissions section
		if (!role.hasFullAccess && body.permission_ids) {
			// add new permissions
			await RolePermissions.createMany(
				body.permission_ids.map((permissionId) => ({
					roleId: role.id,
					permissionId,
				}))
			)
		}

		return response.created(await serializer.serializeOne(RolesSerializer, 'upserted', role))
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Update Roles
	// ----------------------------------------------------------------------------------------------------
	public static async update({ response, validator, serializer, authUser, i18n, bouncer }: HTTPContext) {
		await bouncer.authorize(RolesPolicy, 'canUpdate')
		const params = await validator.validateParam(RolesValidator, 'show')
		const body = await validator.validateBody(RolesValidator, 'update')

		const oldRole: Role = await Roles.findOrFail(params.id, {
			message: i18n.t('roles.Role_Not_Found_Message'),
		})

		const role: Role = await Roles.update(params.id, {
			title: body.title,
			isActive: body.is_active,
			hasFullAccess: body.has_full_access,
		})

		await LogService.logUpdate<Role>({
			referenceId: role.id,
			referenceType: LogReferenceType.Role,
			userId: await authUser.userId,
			oldValue: oldRole,
			newValue: role,
		})

		// Update Role Permissions
		if (!role.hasFullAccess && body.permission_ids) {
			// Delete all role permissions that are not in the body.permission_ids array
			await RolePermissions.softDeleteAll({
				filters: [
					eq(rolePermissions.roleId, role.id),
					notInArray(rolePermissions.permissionId, body.permission_ids),
				],
			})

			const existingRolePermissions = await RolePermissions.findAll({
				filters: [eq(rolePermissions.roleId, role.id)],
			})

			const existingRolePermissionsIds = existingRolePermissions.map(
				(rolePermission) => rolePermission.permissionId
			)

			const newPermissionsIds = body.permission_ids.filter(
				(permissionId) => !existingRolePermissionsIds.includes(permissionId)
			)

			// Create new role permissions
			if (newPermissionsIds.length > 0) {
				await RolePermissions.createMany(
					newPermissionsIds.map((permissionId) => ({
						roleId: role.id,
						permissionId,
					}))
				)

				await LogService.logUpdate({
					referenceId: role.id,
					referenceType: LogReferenceType.Role,
					userId: await authUser.userId,
					oldValue: oldRole,
					newValue: role,
				})
			}
		}

		return response.ok(await serializer.serializeOne(RolesSerializer, 'upserted', role))
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Delete Roles
	// ----------------------------------------------------------------------------------------------------
	public static async delete({ response, validator, i18n, authUser, bouncer }: HTTPContext) {
		await bouncer.authorize(RolesPolicy, 'canDelete')
		const params = await validator.validateParam(RolesValidator, 'show')

		const role: Role = await Roles.findOrFail(params.id, {
			message: i18n.t('roles.Role_Not_Found_Message'),
		})

		await Roles.softDelete(role.id)

		await LogService.logDelete({
			referenceId: role.id,
			referenceType: LogReferenceType.RolePermission,
			userId: await authUser.userId,
			action: LogAction.Delete,
			oldValue: role.title,
		})

		return response.ok({ message: i18n.t('roles.Role_Deleted_Successfully_Message') })
	}

	// ------------------------------------------------------------
	// MARK: Deactivate Role
	// ------------------------------------------------------------
	public static async deactivate({ response, validator, authUser, bouncer, i18n }: HTTPContext) {
		await bouncer.authorize(RolesPolicy, 'canDeactivate')
		const params = await validator.validateParam(RolesValidator, 'show')

		const role: Role = await Roles.findOrFail(params.id, {})

		if (!role.isActive) {
			return response.badRequest({ message: i18n.t('roles.Role_Already_Deactivated_Message') })
		}

		if (!role.canDeactivate) {
			return response.badRequest({ message: i18n.t('roles.Role_Cannot_Be_Deactivated_Message') })
		}

		const updatedRole = await Roles.update(role.id, { isActive: false })

		await LogService.logUpdate<Role>({
			referenceId: role.id,
			referenceType: LogReferenceType.Role,
			userId: await authUser.userId,
			oldValue: role,
			newValue: updatedRole,
		})

		return response.ok({ message: i18n.t('roles.Role_Deactivated_Successfully_Message') })
	}

	// ------------------------------------------------------------
	// MARK: Activate User
	// ------------------------------------------------------------
	public static async activate({ response, validator, authUser, bouncer, i18n }: HTTPContext) {
		await bouncer.authorize(RolesPolicy, 'canActivate')
		const params = await validator.validateParam(RolesValidator, 'show')

		const role: Role = await Roles.findOrFail(params.id, {})

		if (role.isActive) {
			return response.badRequest({ message: i18n.t('roles.Role_Already_Activated_Message') })
		}

		const updatedRole = await Roles.update(role.id, { isActive: true })

		await LogService.logUpdate<Role>({
			referenceId: role.id,
			referenceType: LogReferenceType.Role,
			userId: await authUser.userId,
			oldValue: role,
			newValue: updatedRole,
		})

		return response.ok({ message: i18n.t('roles.Role_Activated_Successfully_Message') })
	}
}
