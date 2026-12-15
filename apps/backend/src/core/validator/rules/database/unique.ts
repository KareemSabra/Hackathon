import type { Column, SQL } from 'drizzle-orm'
import { and, eq, isNull, sql } from 'drizzle-orm'
import type { PgTable } from 'drizzle-orm/pg-core'

import database from '@/core/database'
import type { SoftDeleteTable } from '@/core/drizzle/types/SoftDeleteTable'
import Utilities from '@/core/utilities'

type UniqueOptions = {
	table: SoftDeleteTable<PgTable>
	column: Column
	filters?: (SQL | undefined)[]
	withDeleted?: boolean
	message?: string
}

export function unique({ table, column, filters = [], withDeleted = false, message }: UniqueOptions) {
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

		if (results.length > 0) {
			issues.push({
				code: 'custom',
				message:
					message ??
					`The ${column.name} you entered is already in use. Please provide a unique ${column.name}.`,
			})
		}

		return value
	}
}
