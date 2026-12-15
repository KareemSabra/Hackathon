import { eq } from 'drizzle-orm'

import LogsPolicy from '../../policies/LogsPolicy'
import Logs from '../../repositories/Logs'
import { logs } from '../../schemas/logs'
import LogsSerializer from '../../serializers/dashboard/LogsSerializer'
import type { Log } from '../../types/Log'
import LogsValidator from '../../validators/dashboard/LogsValidator'

import { appConfig } from '@/config/appConfig'
import type { PaginatedResults } from '@/core/drizzle/types/PaginatedResults'
import type { HTTPContext } from '@/core/http/types/HTTPContext'
import { users } from '@/features/users/schemas/users'

export default class LogsController {
	// ----------------------------------------------------------------------------------------------------
	// MARK: List Logs
	// ----------------------------------------------------------------------------------------------------
	public static async index({ response, validator, serializer, bouncer }: HTTPContext) {
		await bouncer.authorize(LogsPolicy, 'canList')
		const query = await validator.validateQuery(LogsValidator, 'list')
		const userId = query.user_id
		const referenceId = query.reference_id
		const referenceType = query.reference_type
		const action = query.action

		const fetchedLogs: PaginatedResults<Log> = await Logs.paginateAll({
			filters: [
				referenceId ? eq(logs.referenceId, referenceId) : undefined,
				referenceType ? eq(logs.referenceType, referenceType) : undefined,
				userId ? eq(logs.userId, userId) : undefined,
				action ? eq(logs.action, action) : undefined,
			],
			orderBy: [
				{
					column: query.sort_by ?? appConfig.database.sortBy,
					direction: query.order_by ?? appConfig.database.orderBy,
				},
			],
			search: {
				columns: [
					{ column: logs.id },
					{ column: logs.referenceId },
					{ column: users.fullName, relation: { table: users, foreignKey: logs.userId } },
					{ column: users.email, relation: { table: users, foreignKey: logs.userId } },
				],
				value: query.search,
			},
			page: query.page,
			perPage: query.per_page,
		})

		const serializedLogs = await serializer.serializePaginated(LogsSerializer, 'brief', fetchedLogs)
		return response.ok(serializedLogs)
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Show Logs
	// ----------------------------------------------------------------------------------------------------
	public static async show({ response, validator, serializer, i18n, bouncer }: HTTPContext) {
		await bouncer.authorize(LogsPolicy, 'canShow')
		const params = await validator.validateParam(LogsValidator, 'show')

		const log: Log = await Logs.findOrFail(params.id, {
			message: i18n.t('logs.Log_Not_Found_Message'),
			preload: {
				user: {
					with: {
						role: true,
					},
				},
			},
		})

		const serializedLog = await serializer.serializeOne(LogsSerializer, 'full', log)
		return response.ok(serializedLog)
	}
}
