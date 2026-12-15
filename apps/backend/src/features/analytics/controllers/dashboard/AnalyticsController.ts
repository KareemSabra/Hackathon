import { defaultAnalyticsRange } from '../../constants/analyticsRanges'
import AnalyticsService from '../../services/AnalyticsService'
import AnalyticsValidator from '../../validators/dashboard/AnalyticsValidator'

import type { HTTPContext } from '@/core/http/types/HTTPContext'
import RequestsService from '@/features/requests/services/RequestsService'

export default class AnalyticsController {
	// ----------------------------------------------------------------------------------------------------
	// MARK: Overview (everything the dashboard charts need, scoped to what the user may see)
	// ----------------------------------------------------------------------------------------------------
	public static async overview({ response, validator, authUser, i18n }: HTTPContext) {
		const query = await validator.validateQuery(AnalyticsValidator, 'overview')
		const access = await RequestsService.getAccess(authUser)

		const data = await AnalyticsService.overview(access, query.range ?? defaultAnalyticsRange, (key) => i18n.t(key))

		return response.ok({ data })
	}
}
