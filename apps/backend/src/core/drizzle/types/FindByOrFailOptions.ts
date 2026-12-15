import type { DBQueryConfig, SQL } from 'drizzle-orm'
import type { PgTable } from 'drizzle-orm/pg-core'

import type { OrderBy } from '@/core/database/enums/OrderBy'

export type FindByOrFailOptions<T extends PgTable> = {
	filters?: (SQL | undefined)[]
	orderBy?: { column: keyof T['$inferSelect'] | string; direction: OrderBy }[]
	preload?: DBQueryConfig['with']
	extras?: Record<string, unknown>
	withDeleted?: boolean
	withBasePreload?: boolean
	message?: string
}
