import { Elysia } from 'elysia'

import LogsController from '../controllers/dashboard/LogsController'

export const logsRoutes = new Elysia({ prefix: '/logs' })
	.get('/', LogsController.index)
	.get('/:id', LogsController.show)
