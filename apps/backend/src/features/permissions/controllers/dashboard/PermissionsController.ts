import Permissions from '../../repositories/Permissions'
import PermissionsSerializer from '../../serializers/dashboard/PermissionsSerializer'
import type { Permission } from '../../types/Permission'
import PermissionsValidator from '../../validators/dashboard/PermissionsValidator'

import type { HTTPContext } from '@/core/http/types/HTTPContext'

export default class PermissionsController {
	// ----------------------------------------------------------------------------------------------------
	// MARK: List Permissions
	// ----------------------------------------------------------------------------------------------------
	public static async index({ response, serializer }: HTTPContext) {
		const fetchedPermissions: Permission[] = await Permissions.findAll()

		return response.ok(await serializer.serializeMany(PermissionsSerializer, 'brief', fetchedPermissions))
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Show Permissions
	// ----------------------------------------------------------------------------------------------------
	public static async show({ response, validator, serializer }: HTTPContext) {
		const params = await validator.validateParam(PermissionsValidator, 'show')

		const permission: Permission = await Permissions.findOrFail(params.id)

		return response.ok(await serializer.serializeOne(PermissionsSerializer, 'brief', permission))
	}
}
