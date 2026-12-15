import type { Column, SQL } from 'drizzle-orm'
import { and, eq, isNull, sql } from 'drizzle-orm'
import type { PgTable } from 'drizzle-orm/pg-core'

import database from '@/core/database'
import type { SoftDeleteTable } from '@/core/drizzle/types/SoftDeleteTable'
import Utilities from '@/core/utilities'

type ExistsOptions = {
	table: SoftDeleteTable<PgTable>
	column: Column
	filters?: (SQL | undefined)[]
	withDeleted?: boolean
	message?: string
}

export function exists({ table, column, filters = [], withDeleted = false, message }: ExistsOptions) {
	return async ({ value, issues }: any) => {
		if (!value) {
			return
		}

		const softDeletedConditions: (SQL | undefined)[] = []
		const conditions: (SQL | undefined)[] = [
			typeof value === 'string' && !Utilities.isUUID(value)
				? eq(sql`LOWER(${column})`, value.toLowerCase())
				: eq(column, value),
			...filters,
		]

		if (!withDeleted) {
			softDeletedConditions.push(isNull(table.deletedAt))
		}

		const results = await database
			.select({ id: table.id as any })
			.from(table)
			.where(and(...softDeletedConditions, ...conditions))

		if (results.length === 0) {
			issues.push({
				code: 'custom',
				message:
					message ??
					`The provided ${column.name} is not found in our records. Please ensure the ${column.name} is correct and try again.`,
			})
		}

		return value
	}
}
