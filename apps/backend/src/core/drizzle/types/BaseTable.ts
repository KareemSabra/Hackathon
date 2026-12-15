import type { Column } from 'drizzle-orm'
import type { PgTable } from 'drizzle-orm/pg-core'

export type BaseTable<T extends PgTable> = T & {
	id: Column
	createdAt: Column
	updatedAt: Column
}
