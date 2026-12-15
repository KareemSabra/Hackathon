import type { AppConfig } from '@/core/app/types/AppConfig'
import { OrderBy } from '@/core/database/enums/OrderBy'

export const appConfig: AppConfig = {
	database: {
		sortBy: 'id',
		orderBy: OrderBy.Desc,
	},
}
