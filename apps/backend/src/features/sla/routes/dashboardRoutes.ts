import { Elysia } from 'elysia'

import SlaController from '../controllers/dashboard/SlaController'

export const slaRoutes = new Elysia({ prefix: '/sla' })
	.get('/overview', SlaController.overview)
	.get('/settings', SlaController.settings)
	.put('/settings', SlaController.updateSettings)
	.get('/holidays', SlaController.holidays)
	.post('/holidays', SlaController.createHoliday)
	.delete('/holidays/:id', SlaController.deleteHoliday)
	.get('/targets', (context) => SlaController.targets(context as never))
	.put('/targets', (context) => SlaController.updateTargets(context as never))
