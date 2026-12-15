import type { DBQueryConfig, SQL } from 'drizzle-orm'
import type { PgTable } from 'drizzle-orm/pg-core'

import type { OrderBy } from '@/core/database/enums/OrderBy'

export type FindFirstOrFailOptions<T extends PgTable> = {
	filters?: (SQL | undefined)[]
	orderBy?: { column: keyof T['$inferSelect'] | string; direction: OrderBy }[]
	withDeleted?: boolean
	preload?: DBQueryConfig['with']
	extras?: Record<string, unknown>
	withBasePreload?: boolean
	message?: string
}
