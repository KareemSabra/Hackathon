import type { OrderBy } from '@/core/database/enums/OrderBy'

export type DatabaseQueryConfig = {
	sortBy: string
	orderBy: OrderBy
}
