import { Elysia } from 'elysia'

import RolePermissionsController from '../controllers/dashboard/RolePermissionsController'

export const rolePermissionsRoutes = new Elysia({ prefix: '/role_permissions' })
	.get('/', RolePermissionsController.index)
	.get('/:id', RolePermissionsController.show)
	.post('/', RolePermissionsController.create)
	.delete('/:id', RolePermissionsController.delete)
