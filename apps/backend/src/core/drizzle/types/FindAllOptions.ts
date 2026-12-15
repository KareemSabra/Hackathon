import type { DBQueryConfig, SQL } from 'drizzle-orm'
import type { PgTable } from 'drizzle-orm/pg-core'

import type { SearchCriteria } from './Search'

import type { OrderBy } from '@/core/database/enums/OrderBy'

export type FindAllOptions<T extends PgTable> = {
	orderBy?: { column: keyof T['$inferSelect'] | string; direction: OrderBy }[]
	filters?: (SQL | undefined)[]
	search?: { columns: SearchCriteria[]; value: string | number | undefined }
	preload?: DBQueryConfig['with']
	extras?: Record<string, unknown>
	withDeleted?: boolean
	withBasePreload?: boolean
}
