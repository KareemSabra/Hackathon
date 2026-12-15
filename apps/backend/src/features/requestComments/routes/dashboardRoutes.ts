import { Elysia } from 'elysia'

import RequestCommentsController from '../controllers/dashboard/RequestCommentsController'

/** Mounted inside `/requests`, so every path starts with `/requests/:id`. */
export const requestCommentsRoutes = new Elysia()
	.get('/:id/comments', RequestCommentsController.index)
	.post('/:id/comments', RequestCommentsController.create)
	.put('/:id/comments/:commentId', RequestCommentsController.update)
	.delete('/:id/comments/:commentId', RequestCommentsController.delete)
