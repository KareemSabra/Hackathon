import { eq } from 'drizzle-orm'

import LogsPolicy from '../../policies/LogsPolicy'
import Logs from '../../repositories/Logs'
import { logs } from '../../schemas/logs'
import LogsSerializer from '../../serializers/dashboard/LogsSerializer'
import LogRecordsService from '../../services/LogRecordsService'
import type { Log } from '../../types/Log'
import LogsValidator from '../../validators/dashboard/LogsValidator'

import { appConfig } from '@/config/appConfig'
import type { PaginatedResults } from '@/core/drizzle/types/PaginatedResults'
import type { HTTPContext } from '@/core/http/types/HTTPContext'
import AccessService from '@/features/access/services/AccessService'

export default class LogsController {
	// ----------------------------------------------------------------------------------------------------
	// MARK: List Logs
	// ----------------------------------------------------------------------------------------------------
	public static async index({ response, validator, serializer, bouncer, authUser }: HTTPContext) {
		await bouncer.authorize(LogsPolicy, 'canList')
		const access = await AccessService.resolve(authUser)
		const query = await validator.validateQuery(LogsValidator, 'list')
		const userId = query.user_id
		const referenceId = query.reference_id
		const referenceType = query.reference_type
		const action = query.action

		const fetchedLogs: PaginatedResults<Log> = await Logs.paginateAll({
			filters: [
				AccessService.logsScope(access),
				referenceId ? eq(logs.referenceId, referenceId) : undefined,
				referenceType ? eq(logs.referenceType, referenceType) : undefined,
				userId ? eq(logs.userId, userId) : undefined,
				action ? eq(logs.action, action) : undefined,
				query.search ? LogRecordsService.searchCondition(query.search) : undefined,
			],
			orderBy: [
				{
					column: query.sort_by ?? appConfig.database.sortBy,
					direction: query.order_by ?? appConfig.database.orderBy,
				},
			],
			page: query.page,
			perPage: query.per_page,
		})

		const serializedLogs = await serializer.serializePaginated(LogsSerializer, 'brief', {
			...fetchedLogs,
			data: await LogRecordsService.withRecords(fetchedLogs.data),
		})
		return response.ok(serializedLogs)
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Show Logs
	// ----------------------------------------------------------------------------------------------------
	public static async show({ response, validator, serializer, i18n, bouncer, authUser }: HTTPContext) {
		await bouncer.authorize(LogsPolicy, 'canShow')
		const access = await AccessService.resolve(authUser)
		const params = await validator.validateParam(LogsValidator, 'show')

		// A log outside the user's scope is reported as not found, so ids cannot be probed
		const log: Log = await Logs.findOrFail(params.id, {
			filters: [AccessService.logsScope(access)],
			message: i18n.t('logs.Log_Not_Found_Message'),
			preload: {
				user: {
					with: {
						role: true,
					},
				},
			},
		})

		const [logWithRecord] = await LogRecordsService.withRecords([log])
		const serializedLog = await serializer.serializeOne(LogsSerializer, 'full', logWithRecord ?? log)
		return response.ok(serializedLog)
	}
}
