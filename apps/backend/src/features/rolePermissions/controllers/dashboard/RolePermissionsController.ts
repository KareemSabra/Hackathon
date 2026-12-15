import { eq } from 'drizzle-orm'

import RolePermissions from '../../repositories/RolePermissions'
import { rolePermissions } from '../../schemas/rolePermissions'
import RolePermissionsSerializer from '../../serializers/dashboard/RolePermissionsSerializer'
import type { RolePermission } from '../../types/RolePermission'
import RolePermissionsValidator from '../../validators/dashboard/RolePermissionsValidator'

import { appConfig } from '@/config/appConfig'
import type { PaginatedResults } from '@/core/drizzle/types/PaginatedResults'
import type { HTTPContext } from '@/core/http/types/HTTPContext'

export default class RolePermissionsController {
	// ----------------------------------------------------------------------------------------------------
	// MARK: List RolePermissions
	// ----------------------------------------------------------------------------------------------------
	public static async index({ response, validator, serializer }: HTTPContext) {
		const query = await validator.validateQuery(RolePermissionsValidator, 'list')

		const fetchedRolePermissions: PaginatedResults<RolePermission> = await RolePermissions.paginateAll({
			filters: [eq(rolePermissions.roleId, query.role_id as string)],
			orderBy: [
				{
					column: query.sort_by ?? appConfig.database.sortBy,
					direction: query.order_by ?? appConfig.database.orderBy,
				},
			],
			preload: {
				role: true,
				permission: true,
			},
			page: query.page,
			perPage: query.per_page,
		})

		return response.ok(
			await serializer.serializePaginated(RolePermissionsSerializer, 'brief', fetchedRolePermissions)
		)
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Show RolePermissions
	// ----------------------------------------------------------------------------------------------------
	public static async show({ response, validator, serializer, i18n }: HTTPContext) {
		const params = await validator.validateParam(RolePermissionsValidator, 'show')

		const rolePermission: RolePermission = await RolePermissions.findOrFail(params.id, {
			message: i18n.t('role_permissions.Role_Permission_Not_Found_Message'),
			preload: {
				role: true,
				permission: true,
			},
		})

		return response.ok(await serializer.serializeOne(RolePermissionsSerializer, 'full', rolePermission))
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Create RolePermissions
	// ----------------------------------------------------------------------------------------------------
	public static async create({ response, validator, serializer }: HTTPContext) {
		const body = await validator.validateBody(RolePermissionsValidator, 'create')

		const rolePermissions = await RolePermissions.createMany(
			body.permission_ids.map((permissionId) => ({
				roleId: body.role_id,
				permissionId,
			}))
		)

		return response.created(await serializer.serializeMany(RolePermissionsSerializer, 'upserted', rolePermissions))
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Delete RolePermissions
	// ----------------------------------------------------------------------------------------------------
	public static async delete({ response, validator, i18n }: HTTPContext) {
		const params = await validator.validateParam(RolePermissionsValidator, 'show')

		const rolePermission = await RolePermissions.findOrFail(params.id, {
			message: i18n.t('role_permissions.Role_Permission_Not_Found_Message'),
		})

		await RolePermissions.softDelete(rolePermission.id)

		return response.ok({ message: i18n.t('role_permissions.Role_Permission_Deleted_Successfully_Message') })
	}
}
