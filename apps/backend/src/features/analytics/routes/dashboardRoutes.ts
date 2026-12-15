import { Elysia } from 'elysia'

import AnalyticsController from '../controllers/dashboard/AnalyticsController'

export const analyticsRoutes = new Elysia({ prefix: '/analytics' }).get('/overview', AnalyticsController.overview)
