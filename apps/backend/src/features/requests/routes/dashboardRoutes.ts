import { Elysia } from 'elysia'

import RequestsController from '../controllers/dashboard/RequestsController'

import { requestCommentsRoutes } from '@/features/requestComments/routes/dashboardRoutes'

export const requestsRoutes = new Elysia({ prefix: '/requests' })
	.get('/board', RequestsController.board)
	.get('/context', RequestsController.context)
	.get('/', RequestsController.index)
	.post('/', RequestsController.create)
	.get('/:id', RequestsController.show)
	.put('/:id', RequestsController.update)
	.delete('/:id', RequestsController.delete)
	.get('/:id/history', RequestsController.history)
	.post('/:id/move', RequestsController.move)
	.post('/:id/hod-decision', RequestsController.hodDecision)
	.post('/:id/tech-decision', RequestsController.techDecision)
	.use(requestCommentsRoutes)
