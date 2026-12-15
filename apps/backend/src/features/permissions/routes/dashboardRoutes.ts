import { Elysia } from 'elysia'

import PermissionsController from '../controllers/dashboard/PermissionsController'

export const permissionsRoutes = new Elysia({ prefix: '/permissions' })
	.get('/', PermissionsController.index)
	.get('/:id', PermissionsController.show)
