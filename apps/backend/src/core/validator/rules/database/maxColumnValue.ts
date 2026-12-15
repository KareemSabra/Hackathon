import type { Column, SQL } from 'drizzle-orm'
import { and, getTableName, gte, isNull } from 'drizzle-orm'
import type { PgTable } from 'drizzle-orm/pg-core'

import database from '@/core/database'
import type { SoftDeleteTable } from '@/core/drizzle/types/SoftDeleteTable'

type MaxColumnValueOptions = {
	table: SoftDeleteTable<PgTable>
	identifierColumn: Column
	identifier: string
	column: Column
	filters?: (SQL | undefined)[]
	withDeleted?: boolean
	message?: string
	notFoundMessage?: string
}

export function maxColumnValue({
	table,
	identifierColumn,
	identifier,
	column,
	filters = [],
	withDeleted = false,
	message,
	notFoundMessage,
}: MaxColumnValueOptions) {
	return async ({ value, issues }: any) => {
		if (!value) {
			return
		}

		const softDeletedConditions: (SQL | undefined)[] = []

		const conditions: (SQL | undefined)[] = [gte(identifierColumn, identifier), ...filters]

		if (!withDeleted) {
			softDeletedConditions.push(isNull(table.deletedAt))
		}

		const results = await database
			.select()
			.from(table)
			.where(and(...softDeletedConditions, ...conditions))

		if (results.length === 0) {
			issues.push({
				input: value,
				code: 'custom',
				message:
					notFoundMessage ??
					`The provided ${identifierColumn.name} is not found in the ${getTableName(table)} table. Please ensure the ${identifierColumn.name} is correct and try again.`,
			})

			return value
		}

		const result = results[0] as Record<string, any>

		if (result[column.name] < value) {
			issues.push({
				input: value,
				code: 'custom',
				message: message ?? `The ${column.name} must be less than or equal to ${result[column.name]}.`,
			})
		}

		return value
	}
}
