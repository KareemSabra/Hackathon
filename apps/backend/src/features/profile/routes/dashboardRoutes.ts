import { Elysia } from 'elysia'

import ProfileController from '../controllers/dashboard/ProfileController'

export const profileRoutes = new Elysia({ prefix: '/profile' })
	.get('/', ProfileController.show)
	.put('/', ProfileController.update)
	.post('/change_password', ProfileController.changePassword)
	.get('/permissions', ProfileController.permissions)
