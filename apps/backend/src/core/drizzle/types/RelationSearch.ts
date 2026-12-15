import type { PgColumn, PgTable } from 'drizzle-orm/pg-core'

import type { DirectSearch } from './DirectSearch'
import type { SoftDeleteTable } from './SoftDeleteTable'

export type RelationSearch = DirectSearch & {
	relation: {
		table: SoftDeleteTable<PgTable>
		foreignKey: PgColumn
	}
}
