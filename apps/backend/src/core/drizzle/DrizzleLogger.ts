import type { Logger } from 'drizzle-orm'

import { logger } from '../logger'

export default class DrizzleLogger implements Logger {
	logQuery(query: string, params: unknown[]): void {
		logger.info({
			Query: query,
			Params: params.map((param: any, index: number) => `$${index + 1}: ${param}`),
		})
	}
}
