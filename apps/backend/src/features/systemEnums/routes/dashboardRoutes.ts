import { Elysia } from 'elysia'

import SystemEnumsController from '../controllers/app/SystemEnumsController'

export const systemEnumsRoutes = new Elysia({ prefix: '/system_enums' }).get('/', SystemEnumsController.index, {
	detail: {
		summary: 'Get All System Enums',
		description:
			'Returns a list of all system enums used throughout the application, including sort order, permission groups, and attachment reference types',
		tags: ['System Enums'],
	},
})
