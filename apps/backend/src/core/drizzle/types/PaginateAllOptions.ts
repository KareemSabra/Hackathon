import type { DBQueryConfig, SQL } from 'drizzle-orm'
import type { PgTable } from 'drizzle-orm/pg-core'

import type { SearchCriteria } from './Search'

import type { OrderBy } from '@/core/database/enums/OrderBy'

export type PaginateAllOptions<T extends PgTable> = {
	filters?: (SQL | undefined)[]
	orderBy?: { column: keyof T['$inferSelect'] | string; direction: OrderBy }[]
	search?: { columns: SearchCriteria[]; value: string | number | undefined }
	preload?: DBQueryConfig['with']
	extras?: Record<string, unknown>
	withDeleted?: boolean
	withBasePreload?: boolean
	page?: number
	perPage?: number
}
