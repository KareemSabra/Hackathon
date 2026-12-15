import { Elysia } from 'elysia'

import AccessController from '../controllers/dashboard/AccessController'

export const accessRoutes = new Elysia({ prefix: '/access' })
	.get('/me', AccessController.me)
	.get('/overview', AccessController.overview)
	.put('/users/:id', AccessController.updateLevel)
