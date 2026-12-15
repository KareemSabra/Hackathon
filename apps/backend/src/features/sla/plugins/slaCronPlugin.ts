import { cron } from '@elysiajs/cron'

import SlaNotificationsService from '../services/SlaNotificationsService'

import { logger } from '@/core/logger'

/** Checks the response times every 5 minutes and emails the owners of the ones at risk or breached. */
export const slaCronPlugin = cron({
	name: 'sla-deadlines',
	pattern: '*/5 * * * *',
	protect: true,
	async run() {
		try {
			await SlaNotificationsService.run()
		} catch (error) {
			logger.error('The SLA deadline check failed', error)
		}
	},
})
