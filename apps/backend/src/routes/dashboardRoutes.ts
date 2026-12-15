import Elysia from 'elysia'

import Health from '@/core/health'
import type { HTTPContext } from '@/core/http/types/HTTPContext'
import { accessRoutes } from '@/features/access/routes/dashboardRoutes'
import { analyticsRoutes } from '@/features/analytics/routes/dashboardRoutes'
import { assistantRoutes } from '@/features/assistant/routes/dashboardRoutes'
import { attachmentsRoutes } from '@/features/attachments/routes/dashboardRoutes'
import { uploadsRoutes } from '@/features/attachments/routes/uploadsRoutes'
import AuthMiddleware from '@/features/authentication/middlewares/dashboard/AuthMiddleware'
import { authenticationRoutes } from '@/features/authentication/routes/dashboardRoutes'
import { departmentsRoutes } from '@/features/departments/routes/dashboardRoutes'
import { logsRoutes } from '@/features/logs/routes/dashboardRoutes'
import { permissionsRoutes } from '@/features/permissions/routes/dashboardRoutes'
import { profileRoutes } from '@/features/profile/routes/dashboardRoutes'
import { requestsRoutes } from '@/features/requests/routes/dashboardRoutes'
import { rolesRoutes } from '@/features/roles/routes/dashboardRoutes'
import { slaRoutes } from '@/features/sla/routes/dashboardRoutes'
import { systemEnumsRoutes } from '@/features/systemEnums/routes/dashboardRoutes'
import { usersRoutes } from '@/features/users/routes/dashboardRoutes'

export const dashboardRoutes = new Elysia({ prefix: '/dashboard' })
	.get('/', async () => ({ message: `Hackathon APIs Dashboard API ${process.env.APP_ENV}`, version: '1.0.0' }))
	.get('/health', async () => await Health.check())
	.use(systemEnumsRoutes)
	.use(authenticationRoutes)
	.use(uploadsRoutes)
	.guard(
		{
			beforeHandle: async (context) => {
				await AuthMiddleware.checkAuth(context as unknown as HTTPContext)
			},
		},
		(router) =>
			router
				.use(profileRoutes)
				.use(accessRoutes)
				.use(usersRoutes)
				.use(departmentsRoutes)
				.use(rolesRoutes)
				.use(attachmentsRoutes)
				.use(permissionsRoutes)
				.use(logsRoutes)
				.use(requestsRoutes)
				.use(analyticsRoutes)
				.use(slaRoutes)
				.use(assistantRoutes)
	)
