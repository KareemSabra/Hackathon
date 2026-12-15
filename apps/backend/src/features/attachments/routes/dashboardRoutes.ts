import { Elysia } from 'elysia'

import AttachmentsController from '../controllers/dashboard/AttachmentsController'

export const attachmentsRoutes = new Elysia({ prefix: '/attachments' })
	.get('/', AttachmentsController.index)
	.get('/:id', AttachmentsController.show)
	.post('/', AttachmentsController.create)
	.delete('/:id', AttachmentsController.delete)
