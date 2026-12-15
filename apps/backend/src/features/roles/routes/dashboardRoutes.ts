import { Elysia } from 'elysia'

import RolesController from '../controllers/dashboard/RolesController'

export const rolesRoutes = new Elysia({ prefix: '/roles' })
	.get('/', RolesController.index)
	.get('/:id', RolesController.show)
	.post('/', RolesController.create)
	.put('/:id', RolesController.update)
	.delete('/:id', RolesController.delete)
	.post('/:id/deactivate', RolesController.deactivate)
	.post('/:id/activate', RolesController.activate)
