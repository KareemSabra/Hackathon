import cors from '@elysiajs/cors'
import { Elysia } from 'elysia'

import { requestContextPlugin } from './core/plugins/requestContextPlugin'
import { timeLogger } from './core/timeLogger'

import { errorsPlugin } from '@/core/exceptions/plugins/errorsPlugin'
import { logger } from '@/core/logger'
import { slaCronPlugin } from '@/features/sla/plugins/slaCronPlugin'
import { dashboardRoutes } from '@/routes/dashboardRoutes'

export const app = new Elysia({ prefix: '/api/v1' })
	.use(cors())
	.use(timeLogger())
	// .use(rateLimitPlugin)
	.use(errorsPlugin)
	.use(requestContextPlugin)
	.use(dashboardRoutes)
	.use(slaCronPlugin)
	.listen(process.env.PORT || 3000)

logger.success(
	`🚀 Server started and running at ${app.server?.url.protocol}//${app.server?.hostname}:${app.server?.port?.toString()}/api/v1`
)
