import { Elysia } from 'elysia'

import AssistantController from '../controllers/dashboard/AssistantController'

export const assistantRoutes = new Elysia({ prefix: '/assistant' }).post('/chat', AssistantController.chat)
