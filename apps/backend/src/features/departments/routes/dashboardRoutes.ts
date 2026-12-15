import { Elysia } from 'elysia'

import DepartmentsController from '../controllers/dashboard/DepartmentsController'

export const departmentsRoutes = new Elysia({ prefix: '/departments' })
	.get('/', DepartmentsController.index)
	.get('/:id', DepartmentsController.show)
	.post('/', DepartmentsController.create)
	.put('/:id', DepartmentsController.update)
	.delete('/:id', DepartmentsController.delete)
	.post('/:id/deactivate', DepartmentsController.deactivate)
	.post('/:id/activate', DepartmentsController.activate)