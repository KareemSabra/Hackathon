import Elysia from 'elysia'
import { rateLimit } from 'elysia-rate-limit'

import { env } from '@/core/env'

export const rateLimitPlugin = new Elysia().use(
	rateLimit({
		scoping: 'global',
		duration: env.get('REQUEST_INTERVAL_MS') || 1000,
		max: env.get('MAX_REQUESTS_COUNT'),
		errorResponse: new Response(
			JSON.stringify({
				error: 'Rate Limit Exceeded',
				message: 'You have reached the maximum number of requests. Please try again later.',
			}),
			{
				status: 429,
				headers: new Headers({
					'Content-Type': 'application/json',
				}),
			}
		),
	})
)
