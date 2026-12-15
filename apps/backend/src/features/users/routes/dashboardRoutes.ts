import { Elysia } from 'elysia'

import UsersController from '../controllers/dashboard/UsersController'

export const usersRoutes = new Elysia({ prefix: '/users' })
	.get('/', UsersController.index)
	.get('/:id', UsersController.show)
	.post('/', UsersController.create)
	.put('/:id', UsersController.update)
	.delete('/:id', UsersController.delete)
	.post('/:id/activate', UsersController.activate)
	.post('/:id/deactivate', UsersController.deactivate)
	.post('/:id/resend_invitation', UsersController.resendInvitation)
