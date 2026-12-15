import type { Column } from 'drizzle-orm'
import type { PgTable } from 'drizzle-orm/pg-core'

import type { BaseTable } from './BaseTable'

export type SoftDeleteTable<T extends PgTable> = BaseTable<T> & {
	deletedAt: Column
}
