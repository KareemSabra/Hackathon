import { camelCase } from 'change-case'
import check from 'check-types'
import type { Column, DBQueryConfig, SQL } from 'drizzle-orm'
import { and, asc, desc, eq, ilike, inArray, isNull, or, sql } from 'drizzle-orm'
import type { PgColumn, PgTable } from 'drizzle-orm/pg-core'
import { getTableConfig } from 'drizzle-orm/pg-core'

import database from '../database'
import { OrderBy } from '../database/enums/OrderBy'
import ResourceNotFoundException from '../exceptions/classes/ResourceNotFoundException'
import Utilities from '../utilities'

import type { CountOptions } from './types/CountOptions'
import type { CreateOptions } from './types/CreateOptions'
import type { ExistsOptions } from './types/ExistsOptions'
import type { FindAllOptions } from './types/FindAllOptions'
import type { FindByAnyOptions } from './types/FindByAnyOptions'
import type { FindByAnyOrFailOptions } from './types/FindByAnyOrFailOptions'
import type { FindByOptions } from './types/FindByOptions'
import type { FindByOrFailOptions } from './types/FindByOrFailOptions'
import type { FindFirstOptions } from './types/FindFirstOptions'
import type { FindFirstOrFailOptions } from './types/FindFirstOrFailOptions'
import type { FindOptions } from './types/FindOptions'
import type { FindOrFailOptions } from './types/FindOrFailOptions'
import type { PaginateAllOptions } from './types/PaginateAllOptions'
import type { PaginatedResults } from './types/PaginatedResults'
import type { SoftDeleteAllOptions } from './types/SoftDeleteAllOptions'
import type { SoftDeleteTable } from './types/SoftDeleteTable'
import type { UpdateAllOptions } from './types/UpdateAllOptions'
import type { UpdateOptions } from './types/UpdateOptions'
import type { UpsertOptions } from './types/UpsertOptions'

import { app } from '@/server'

export default class BaseRepository {
	static table: SoftDeleteTable<PgTable>
	static basePreload: DBQueryConfig['with']

	// Find All
	static async findAll<T extends PgTable>(
		this: { table: SoftDeleteTable<T>; basePreload: DBQueryConfig['with'] },
		{
			filters = [],
			orderBy = [],
			search,
			preload,
			extras,
			withDeleted = false,
			withBasePreload = true,
		}: FindAllOptions<T> = {}
	): Promise<T['$inferSelect'][]> {
		const softDeletedConditions: SQL[] = []
		const orders: SQL[] = []
		const conditions: SQL[] = []
		const searchConditions: SQL[] = []
		const mergedPreload = withBasePreload ? { ...this.basePreload, ...preload } : { ...preload }

		// Soft Deleted Conditions
		if (!withDeleted) {
			softDeletedConditions.push(isNull(this.table.deletedAt))
		}

		// Handle soft deleted when loading relations
		if (!withDeleted) {
			for (const key of Object.keys(mergedPreload)) {
				if (typeof mergedPreload[key] === 'boolean') {
					mergedPreload[key] = { where: (table: any, { isNull }) => isNull(table.deletedAt) }
				} else if (typeof mergedPreload[key] === 'object') {
					const existingWhere: any = mergedPreload[key].where
					mergedPreload[key].where = (table: any, { isNull }) => {
						const softDeleteCondition = isNull(table.deletedAt)
						return existingWhere ? and(existingWhere(table), softDeleteCondition) : softDeleteCondition
					}
				}
			}
		}

		// Orders
		for (const order of orderBy) {
			if (order.direction === OrderBy.Asc) {
				orders.push(asc(this.table[order.column as keyof T] as SQL))
			} else {
				orders.push(desc(this.table[order.column as keyof T] as SQL))
			}
		}

		// Filters
		for (const filter of filters) {
			if (filter) {
				conditions.push(filter)
			}
		}

		// Search
		if (search?.value) {
			// Search by default in ID column
			if (Utilities.isUUID(search.value as string)) {
				searchConditions.push(eq(this.table.id, search.value))
			} else if (check.integer(search.value) && this.table.id.columnType === 'PgInteger') {
				searchConditions.push(eq(this.table.id, Number(search.value)))
			}

			// Search in direct table columns or relation columns
			for (const searchConfig of search.columns) {
				if ('relation' in searchConfig) {
					// Search in relation columns
					let condition: SQL | undefined

					if (searchConfig.column.columnType === 'PgInteger' && check.integer(search.value)) {
						condition = eq(searchConfig.column, Number(search.value))
					} else if (
						searchConfig.column.columnType === 'PgUUID' &&
						Utilities.isUUID(search.value as string)
					) {
						condition = eq(searchConfig.column, search.value)
					} else if (
						searchConfig.column.columnType === 'PgVarchar' ||
						searchConfig.column.columnType === 'PgText'
					) {
						condition = ilike(searchConfig.column, `%${search.value as string}%`)
					}

					searchConditions.push(
						inArray(
							searchConfig.relation.foreignKey,
							database
								.select({ id: searchConfig.relation.table.id as PgColumn })
								.from(searchConfig.relation.table)
								.where(and(condition, isNull(searchConfig.relation.table.deletedAt)))
						)
					)
				} else {
					// Search in direct table columns
					if (searchConfig.column.columnType === 'PgInteger' && check.integer(search.value)) {
						searchConditions.push(eq(searchConfig.column, Number(search.value)))
					} else if (
						searchConfig.column.columnType === 'PgUUID' &&
						Utilities.isUUID(search.value as string)
					) {
						searchConditions.push(eq(searchConfig.column, search.value))
					} else if (
						searchConfig.column.columnType === 'PgVarchar' ||
						searchConfig.column.columnType === 'PgText'
					) {
						searchConditions.push(ilike(searchConfig.column, `%${search.value as string}%`))
					}
				}
			}
		}

		const { name } = getTableConfig(this.table)
		const tableName = camelCase(name)

		const results = await (database.query[tableName as keyof typeof database.query] as any).findMany({
			where: and(...softDeletedConditions, ...conditions, or(...searchConditions)),
			orderBy: orders,
			with: mergedPreload,
			extras,
		})

		return results
	}

	// PaginateAll
	static async paginateAll<T extends PgTable>(
		this: { table: SoftDeleteTable<T>; basePreload: DBQueryConfig['with'] },
		{
			filters = [],
			orderBy = [],
			search,
			preload,
			extras,
			withDeleted = false,
			withBasePreload = true,
			page = 1,
			perPage = 10,
		}: PaginateAllOptions<T> = {}
	): Promise<PaginatedResults<T['$inferSelect']>> {
		const softDeletedConditions: SQL[] = []
		const orders: SQL[] = []
		const conditions: SQL[] = []
		const searchConditions: SQL[] = []
		const mergedPreload = withBasePreload ? { ...this.basePreload, ...preload } : { ...preload }

		// Soft Deleted Conditions
		if (!withDeleted) {
			softDeletedConditions.push(isNull(this.table.deletedAt))
		}

		// Handle soft deleted when loading relations
		if (!withDeleted) {
			for (const key of Object.keys(mergedPreload)) {
				if (typeof mergedPreload[key] === 'boolean') {
					mergedPreload[key] = { where: (table: any, { isNull }) => isNull(table.deletedAt) }
				} else if (typeof mergedPreload[key] === 'object') {
					const existingWhere: any = mergedPreload[key].where
					mergedPreload[key].where = (table: any, { isNull }) => {
						const softDeleteCondition = isNull(table.deletedAt)
						return existingWhere ? and(existingWhere(table), softDeleteCondition) : softDeleteCondition
					}
				}
			}
		}

		// Orders
		for (const order of orderBy) {
			if (order.direction === OrderBy.Asc) {
				orders.push(asc(this.table[order.column as keyof T] as SQL))
			} else {
				orders.push(desc(this.table[order.column as keyof T] as SQL))
			}
		}

		// Filters
		for (const filter of filters) {
			if (filter) {
				conditions.push(filter)
			}
		}

		// Search
		if (search?.value) {
			// Search by default in ID column
			if (Utilities.isUUID(search.value as string)) {
				searchConditions.push(eq(this.table.id, search.value))
			} else if (check.integer(search.value) && this.table.id.columnType === 'PgInteger') {
				searchConditions.push(eq(this.table.id, Number(search.value)))
			}

			// Search in direct table columns or relation columns
			for (const searchConfig of search.columns) {
				if ('relation' in searchConfig) {
					// Search in relation columns
					let condition: SQL | undefined

					if (searchConfig.column.columnType === 'PgInteger' && check.integer(search.value)) {
						condition = eq(searchConfig.column, Number(search.value))
					} else if (
						searchConfig.column.columnType === 'PgUUID' &&
						Utilities.isUUID(search.value as string)
					) {
						condition = eq(searchConfig.column, search.value)
					} else if (
						searchConfig.column.columnType === 'PgVarchar' ||
						searchConfig.column.columnType === 'PgText'
					) {
						condition = ilike(searchConfig.column, `%${search.value as string}%`)
					}

					searchConditions.push(
						inArray(
							searchConfig.relation.foreignKey,
							database
								.select({ id: searchConfig.relation.table.id as PgColumn })
								.from(searchConfig.relation.table)
								.where(and(condition, isNull(searchConfig.relation.table.deletedAt)))
						)
					)
				} else {
					// Search in direct table columns
					if (searchConfig.column.columnType === 'PgInteger' && check.integer(search.value)) {
						searchConditions.push(eq(searchConfig.column, Number(search.value)))
					} else if (
						searchConfig.column.columnType === 'PgUUID' &&
						Utilities.isUUID(search.value as string)
					) {
						searchConditions.push(eq(searchConfig.column, search.value))
					} else if (
						searchConfig.column.columnType === 'PgVarchar' ||
						searchConfig.column.columnType === 'PgText'
					) {
						searchConditions.push(ilike(searchConfig.column, `%${search.value as string}%`))
					}
				}
			}
		}

		const { name } = getTableConfig(this.table)
		const tableName = camelCase(name)

		const results = await (database.query[tableName as keyof typeof database.query] as any).findMany({
			where: and(...softDeletedConditions, ...conditions, or(...searchConditions)),
			orderBy: orders,
			limit: perPage,
			offset: (page - 1) * perPage,
			extras,
			with: mergedPreload,
		})

		const total = await database.$count(
			this.table,
			and(...softDeletedConditions, ...conditions, or(...searchConditions))
		)

		const firstPage = total ? 1 : null
		const lastPage = Math.ceil(total / perPage)
		const nextPage = page + 1 > lastPage ? null : page + 1
		const previousPage = page - 1 < 1 ? null : page - 1

		const url = `${app.server?.url.toString()}api/v1/${tableName}`
		const nextPageUrl = nextPage ? `${url}?page=${nextPage}` : null
		const previousPageUrl = previousPage ? `${url}?page=${previousPage}` : null
		const firstPageUrl = firstPage ? `${url}?page=${firstPage}` : null
		const lastPageUrl = lastPage ? `${url}?page=${lastPage}` : null

		return {
			meta: {
				page,
				per_page: perPage,
				total,
				first_page: firstPage,
				last_page: lastPage,
				next_page: nextPage,
				previous_page: previousPage,
				next_page_url: nextPageUrl,
				previous_page_url: previousPageUrl,
				first_page_url: firstPageUrl,
				last_page_url: lastPageUrl,
			},
			data: results,
		}
	}

	// Find
	static async findFirst<T extends PgTable>(
		this: { table: SoftDeleteTable<T>; basePreload: DBQueryConfig['with'] },
		{
			filters = [],
			orderBy = [],
			preload,
			extras,
			withDeleted = false,
			withBasePreload = true,
		}: FindFirstOptions<T> = {}
	): Promise<T['$inferSelect'] | null> {
		const softDeletedConditions: SQL[] = []
		const orders: SQL[] = []
		const conditions: SQL[] = []
		const mergedPreload = withBasePreload ? { ...this.basePreload, ...preload } : { ...preload }

		// Soft Deleted Conditions
		if (!withDeleted) {
			softDeletedConditions.push(isNull(this.table.deletedAt))
		}

		// Handle soft deleted when loading relations
		if (!withDeleted) {
			for (const key of Object.keys(mergedPreload)) {
				if (typeof mergedPreload[key] === 'boolean') {
					mergedPreload[key] = { where: (table: any, { isNull }) => isNull(table.deletedAt) }
				} else if (typeof mergedPreload[key] === 'object') {
					const existingWhere: any = mergedPreload[key].where
					mergedPreload[key].where = (table: any, { isNull }) => {
						const softDeleteCondition = isNull(table.deletedAt)
						return existingWhere ? and(existingWhere(table), softDeleteCondition) : softDeleteCondition
					}
				}
			}
		}

		// Orders
		for (const order of orderBy) {
			if (order.direction === OrderBy.Asc) {
				orders.push(asc(this.table[order.column as keyof T] as SQL))
			} else {
				orders.push(desc(this.table[order.column as keyof T] as SQL))
			}
		}

		// Filters
		for (const filter of filters) {
			if (filter) {
				conditions.push(filter)
			}
		}

		const { name } = getTableConfig(this.table)
		const tableName = camelCase(name)

		const result = await (database.query[tableName as keyof typeof database.query] as any).findFirst({
			where: and(...softDeletedConditions, ...conditions),
			with: mergedPreload,
			orderBy: orders,
			extras,
		})

		return result
	}

	// FindFirstOrFail
	static async findFirstOrFail<T extends PgTable>(
		this: { table: SoftDeleteTable<T>; basePreload: DBQueryConfig['with'] },
		{
			filters = [],
			orderBy = [],
			preload,
			extras,
			withDeleted = false,
			withBasePreload = true,
			message = 'This resource not found with this value',
		}: FindFirstOrFailOptions<T> = {}
	): Promise<T['$inferSelect']> {
		const softDeletedConditions: SQL[] = []
		const orders: SQL[] = []
		const conditions: SQL[] = []
		const mergedPreload = withBasePreload ? { ...this.basePreload, ...preload } : { ...preload }

		// Soft Deleted Conditions
		if (!withDeleted) {
			softDeletedConditions.push(isNull(this.table.deletedAt))
		}

		// Handle soft deleted when loading relations
		if (!withDeleted) {
			for (const key of Object.keys(mergedPreload)) {
				if (typeof mergedPreload[key] === 'boolean') {
					mergedPreload[key] = { where: (table: any, { isNull }) => isNull(table.deletedAt) }
				} else if (typeof mergedPreload[key] === 'object') {
					const existingWhere: any = mergedPreload[key].where
					mergedPreload[key].where = (table: any, { isNull }) => {
						const softDeleteCondition = isNull(table.deletedAt)
						return existingWhere ? and(existingWhere(table), softDeleteCondition) : softDeleteCondition
					}
				}
			}
		}

		// Orders
		for (const order of orderBy) {
			if (order.direction === OrderBy.Asc) {
				orders.push(asc(this.table[order.column as keyof T] as SQL))
			} else {
				orders.push(desc(this.table[order.column as keyof T] as SQL))
			}
		}

		// Filters
		for (const filter of filters) {
			if (filter) {
				conditions.push(filter)
			}
		}

		const { name } = getTableConfig(this.table)

		const tableName = camelCase(name)

		const result = await (database.query[tableName as keyof typeof database.query] as any).findFirst({
			where: and(...softDeletedConditions, ...conditions),
			orderBy: orders,
			with: mergedPreload,
			extras,
		})

		if (!result) {
			throw new ResourceNotFoundException({ message, error: null })
		}

		return result
	}

	// Find
	static async find<T extends PgTable>(
		this: { table: SoftDeleteTable<T>; basePreload: DBQueryConfig['with'] },
		id: number | string,
		{
			filters = [],
			orderBy = [],
			preload,
			extras,
			withDeleted = false,
			withBasePreload = true,
		}: FindOptions<T> = {}
	): Promise<T['$inferSelect'] | null> {
		const softDeletedConditions: SQL[] = []
		const orders: SQL[] = []
		const conditions: SQL[] = [eq(this.table.id, id)]
		const mergedPreload = withBasePreload ? { ...this.basePreload, ...preload } : { ...preload }

		// Soft Deleted Conditions
		if (!withDeleted) {
			softDeletedConditions.push(isNull(this.table.deletedAt))
		}

		// Handle soft deleted when loading relations
		if (!withDeleted) {
			for (const key of Object.keys(mergedPreload)) {
				if (typeof mergedPreload[key] === 'boolean') {
					mergedPreload[key] = { where: (table: any, { isNull }) => isNull(table.deletedAt) }
				} else if (typeof mergedPreload[key] === 'object') {
					const existingWhere: any = mergedPreload[key].where
					mergedPreload[key].where = (table: any, { isNull }) => {
						const softDeleteCondition = isNull(table.deletedAt)
						return existingWhere ? and(existingWhere(table), softDeleteCondition) : softDeleteCondition
					}
				}
			}
		}

		// Orders
		for (const order of orderBy) {
			if (order.direction === OrderBy.Asc) {
				orders.push(asc(this.table[order.column as keyof T] as SQL))
			} else {
				orders.push(desc(this.table[order.column as keyof T] as SQL))
			}
		}

		// Filters
		for (const filter of filters) {
			if (filter) {
				conditions.push(filter)
			}
		}

		const { name } = getTableConfig(this.table)
		const tableName = camelCase(name)

		const result = await (database.query[tableName as keyof typeof database.query] as any).findFirst({
			where: and(...softDeletedConditions, ...conditions),
			orderBy: orders,
			with: mergedPreload,
			extras,
		})

		return result
	}

	// FindOrFail
	static async findOrFail<T extends PgTable>(
		this: { table: SoftDeleteTable<T>; basePreload: DBQueryConfig['with'] },
		id: number | string,
		{
			filters = [],
			orderBy = [],
			preload,
			extras,
			withDeleted = false,
			withBasePreload = true,
			message = 'This resource not found with this value',
		}: FindOrFailOptions<T> = {}
	): Promise<T['$inferSelect']> {
		const softDeletedConditions: SQL[] = []
		const orders: SQL[] = []
		const conditions = [eq(this.table.id, id)]
		const mergedPreload = withBasePreload ? { ...this.basePreload, ...preload } : { ...preload }

		// Soft Deleted Conditions
		if (!withDeleted) {
			softDeletedConditions.push(isNull(this.table.deletedAt))
		}

		// Handle soft deleted when loading relations
		if (!withDeleted) {
			for (const key of Object.keys(mergedPreload)) {
				if (typeof mergedPreload[key] === 'boolean') {
					mergedPreload[key] = { where: (table: any, { isNull }) => isNull(table.deletedAt) }
				} else if (typeof mergedPreload[key] === 'object') {
					const existingWhere: any = mergedPreload[key].where
					mergedPreload[key].where = (table: any, { isNull }) => {
						const softDeleteCondition = isNull(table.deletedAt)
						return existingWhere ? and(existingWhere(table), softDeleteCondition) : softDeleteCondition
					}
				}
			}
		}

		// Orders
		for (const order of orderBy) {
			if (order.direction === OrderBy.Asc) {
				orders.push(asc(this.table[order.column as keyof T] as SQL))
			} else {
				orders.push(desc(this.table[order.column as keyof T] as SQL))
			}
		}

		// Filters
		for (const filter of filters) {
			if (filter) {
				conditions.push(filter)
			}
		}

		const { name } = getTableConfig(this.table)

		const tableName = camelCase(name)

		const result = await (database.query[tableName as keyof typeof database.query] as any).findFirst({
			where: and(...softDeletedConditions, ...conditions),
			orderBy: orders,
			with: mergedPreload,
			extras,
		})

		if (!result) {
			throw new ResourceNotFoundException({ message, error: null })
		}

		return result
	}

	// FindBy
	static async findBy<T extends PgTable>(
		this: { table: SoftDeleteTable<T>; basePreload: DBQueryConfig['with'] },
		column: T[keyof T],
		value: any,
		{
			filters = [],
			orderBy = [],
			preload,
			extras,
			withDeleted = false,
			withBasePreload = true,
		}: FindByOptions<T> = {}
	): Promise<T['$inferSelect'] | null> {
		const softDeletedConditions: SQL[] = []
		const orders: SQL[] = []
		const conditions = [eq(column as Column, value)]
		const mergedPreload = withBasePreload ? { ...this.basePreload, ...preload } : { ...preload }

		// Soft Deleted Conditions
		if (!withDeleted) {
			softDeletedConditions.push(isNull(this.table.deletedAt))
		}

		// Handle soft deleted when loading relations
		if (!withDeleted) {
			for (const key of Object.keys(mergedPreload)) {
				if (typeof mergedPreload[key] === 'boolean') {
					mergedPreload[key] = { where: (table: any, { isNull }) => isNull(table.deletedAt) }
				} else if (typeof mergedPreload[key] === 'object') {
					const existingWhere: any = mergedPreload[key].where
					mergedPreload[key].where = (table: any, { isNull }) => {
						const softDeleteCondition = isNull(table.deletedAt)
						return existingWhere ? and(existingWhere(table), softDeleteCondition) : softDeleteCondition
					}
				}
			}
		}

		// Orders
		for (const order of orderBy) {
			if (order.direction === OrderBy.Asc) {
				orders.push(asc(this.table[order.column as keyof T] as SQL))
			} else {
				orders.push(desc(this.table[order.column as keyof T] as SQL))
			}
		}

		// Filters
		for (const filter of filters) {
			if (filter) {
				conditions.push(filter)
			}
		}

		const { name } = getTableConfig(this.table)
		const tableName = camelCase(name)

		const result = await (database.query[tableName as keyof typeof database.query] as any).findFirst({
			where: and(...softDeletedConditions, ...conditions),
			orderBy: orders,
			with: mergedPreload,
			extras,
		})

		return result
	}

	// FindByOrFail
	static async findByOrFail<T extends PgTable>(
		this: { table: SoftDeleteTable<T>; basePreload: DBQueryConfig['with'] },
		column: T[keyof T],
		value: any,
		{
			filters = [],
			orderBy = [],
			preload,
			extras,
			withDeleted = false,
			withBasePreload = true,
			message = 'This resource not found with this value',
		}: FindByOrFailOptions<T> = {}
	): Promise<T['$inferSelect']> {
		const softDeletedConditions: SQL[] = []
		const orders: SQL[] = []
		const conditions: SQL[] = [eq(column as Column, value)]
		const mergedPreload = withBasePreload ? { ...this.basePreload, ...preload } : { ...preload }

		// Soft Deleted Conditions
		if (!withDeleted) {
			softDeletedConditions.push(isNull(this.table.deletedAt))
		}

		// Handle soft deleted when loading relations
		if (!withDeleted) {
			for (const key of Object.keys(mergedPreload)) {
				if (typeof mergedPreload[key] === 'boolean') {
					mergedPreload[key] = { where: (table: any, { isNull }) => isNull(table.deletedAt) }
				} else if (typeof mergedPreload[key] === 'object') {
					const existingWhere: any = mergedPreload[key].where
					mergedPreload[key].where = (table: any, { isNull }) => {
						const softDeleteCondition = isNull(table.deletedAt)
						return existingWhere ? and(existingWhere(table), softDeleteCondition) : softDeleteCondition
					}
				}
			}
		}

		// Orders
		for (const order of orderBy) {
			if (order.direction === OrderBy.Asc) {
				orders.push(asc(this.table[order.column as keyof T] as SQL))
			} else {
				orders.push(desc(this.table[order.column as keyof T] as SQL))
			}
		}

		// Filters
		for (const filter of filters) {
			if (filter) {
				conditions.push(filter)
			}
		}

		const { name } = getTableConfig(this.table)
		const tableName = camelCase(name)

		const result = await (database.query[tableName as keyof typeof database.query] as any).findFirst({
			where: and(...softDeletedConditions, ...conditions),
			orderBy: orders,
			with: mergedPreload,
			extras,
		})

		if (!result) {
			throw new ResourceNotFoundException({ message, error: null })
		}

		return result
	}

	// FindByAny
	static async findByAny<T extends PgTable>(
		this: { table: SoftDeleteTable<T>; basePreload: DBQueryConfig['with'] },
		columns: T[keyof T][],
		value: any,
		{
			filters = [],
			orderBy = [],
			preload,
			extras,
			withDeleted = false,
			withBasePreload = true,
		}: FindByAnyOptions<T> = {}
	): Promise<T['$inferSelect'] | null> {
		const softDeletedConditions: SQL[] = []
		const orders: SQL[] = []
		const conditions: SQL[] = []
		const mergedPreload = withBasePreload ? { ...this.basePreload, ...preload } : { ...preload }

		// Conditions
		for (const column of columns) {
			conditions.push(eq(column as Column, value))
		}

		// Soft Deleted Conditions
		if (!withDeleted) {
			softDeletedConditions.push(isNull(this.table.deletedAt))
		}

		// Handle soft deleted when loading relations
		if (!withDeleted) {
			for (const key of Object.keys(mergedPreload)) {
				if (typeof mergedPreload[key] === 'boolean') {
					mergedPreload[key] = { where: (table: any, { isNull }) => isNull(table.deletedAt) }
				} else if (typeof mergedPreload[key] === 'object') {
					const existingWhere: any = mergedPreload[key].where
					mergedPreload[key].where = (table: any, { isNull }) => {
						const softDeleteCondition = isNull(table.deletedAt)
						return existingWhere ? and(existingWhere(table), softDeleteCondition) : softDeleteCondition
					}
				}
			}
		}

		// Orders
		for (const order of orderBy) {
			if (order.direction === OrderBy.Asc) {
				orders.push(asc(this.table[order.column as keyof T] as SQL))
			} else {
				orders.push(desc(this.table[order.column as keyof T] as SQL))
			}
		}

		// Filters
		for (const filter of filters) {
			if (filter) {
				conditions.push(filter)
			}
		}

		const { name } = getTableConfig(this.table)
		const tableName = camelCase(name)

		const result = await (database.query[tableName as keyof typeof database.query] as any).findFirst({
			where: and(...softDeletedConditions, or(...conditions)),
			orderBy: orders,
			with: mergedPreload,
			extras,
		})

		return result ?? null
	}

	// FindByAnyOrFail
	static async findByAnyOrFail<T extends PgTable>(
		this: { table: SoftDeleteTable<T>; basePreload: DBQueryConfig['with'] },
		columns: (keyof T['_']['columns'])[],
		value: any,
		{
			filters = [],
			orderBy = [],
			preload,
			extras,
			withDeleted = false,
			withBasePreload = true,
			message = 'This resource not found with this value',
		}: FindByAnyOrFailOptions<T> = {}
	): Promise<T['$inferSelect']> {
		const softDeletedConditions: SQL[] = []
		const orders: SQL[] = []
		const conditions: SQL[] = []
		const mergedPreload = withBasePreload ? { ...this.basePreload, ...preload } : { ...preload }

		// Conditions
		for (const column of columns) {
			conditions.push(eq(this.table[column as keyof T] as SQL, value))
		}

		// Soft Deleted Conditions
		if (!withDeleted) {
			softDeletedConditions.push(isNull(this.table.deletedAt))
		}

		// Handle soft deleted when loading relations
		if (!withDeleted) {
			for (const key of Object.keys(mergedPreload)) {
				if (typeof mergedPreload[key] === 'boolean') {
					mergedPreload[key] = { where: (table: any, { isNull }) => isNull(table.deletedAt) }
				} else if (typeof mergedPreload[key] === 'object') {
					const existingWhere: any = mergedPreload[key].where
					mergedPreload[key].where = (table: any, { isNull }) => {
						const softDeleteCondition = isNull(table.deletedAt)
						return existingWhere ? and(existingWhere(table), softDeleteCondition) : softDeleteCondition
					}
				}
			}
		}

		// Orders
		for (const order of orderBy) {
			if (order.direction === OrderBy.Asc) {
				orders.push(asc(this.table[order.column as keyof T] as SQL))
			} else {
				orders.push(desc(this.table[order.column as keyof T] as SQL))
			}
		}

		// Filters
		for (const filter of filters) {
			if (filter) {
				conditions.push(filter)
			}
		}

		const { name } = getTableConfig(this.table)
		const tableName = camelCase(name)

		const result = await (database.query[tableName as keyof typeof database.query] as any).findFirst({
			where: and(...softDeletedConditions, or(...conditions)),
			orderBy: orders,
			with: mergedPreload,
			extras,
		})

		if (!result) {
			throw new ResourceNotFoundException({ message, error: null })
		}

		return result
	}

	// Create
	static async create<T extends PgTable>(
		this: { table: SoftDeleteTable<T>; basePreload: DBQueryConfig['with'] },
		data: T['$inferInsert'],
		{ preload, extras, withBasePreload = true }: CreateOptions = {}
	): Promise<T['$inferSelect']> {
		const mergedPreload = withBasePreload ? { ...this.basePreload, ...preload } : { ...preload }

		if (Object.keys(mergedPreload).length > 0) {
			const createdResult = await database.insert(this.table).values(data).returning()

			if (!createdResult[0]) {
				throw new Error('Failed to create resource')
			}

			const { name } = getTableConfig(this.table)
			const tableName = camelCase(name)

			const result = await (database.query[tableName as keyof typeof database.query] as any).findFirst({
				where: eq(this.table.id, createdResult[0].id),
				with: mergedPreload,
				extras,
			})

			return result
		} else {
			const result = await database.insert(this.table).values(data).returning()
			return result[0]
		}
	}

	// Create Many
	static async createMany<T extends PgTable>(
		this: { table: SoftDeleteTable<T>; basePreload: DBQueryConfig['with'] },
		data: T['$inferInsert'][]
	): Promise<T['$inferSelect'][]> {
		const result = await database.insert(this.table).values(data).returning()
		return result
	}

	// Update
	static async update<T extends PgTable>(
		this: { table: SoftDeleteTable<T>; basePreload: DBQueryConfig['with'] },
		id: number | string,
		data: Partial<T['$inferInsert']>,
		{ preload, extras, withBasePreload = true }: UpdateOptions = {}
	): Promise<T['$inferSelect']> {
		const mergedPreload = withBasePreload ? { ...this.basePreload, ...preload } : { ...preload }

		if (Object.keys(mergedPreload).length > 0) {
			const updatedResult = (await database
				.update(this.table)
				.set({ ...data, updatedAt: new Date() })
				.where(eq(this.table.id, id))
				.returning()) as T['$inferSelect'][]

			if (!updatedResult[0]) {
				throw new Error('Failed to update resource')
			}

			const { name } = getTableConfig(this.table)
			const tableName = camelCase(name)

			const result = await (database.query[tableName as keyof typeof database.query] as any).findFirst({
				where: eq(this.table.id, updatedResult[0].id),
				with: mergedPreload,
				extras,
			})

			return result
		} else {
			const result = (await database
				.update(this.table)
				.set({ ...data, updatedAt: new Date() })
				.where(eq(this.table.id, id))
				.returning()) as T['$inferSelect'][]

			return result[0]
		}
	}

	static async updateMany<T extends PgTable>(
		this: { table: SoftDeleteTable<T>; basePreload: DBQueryConfig['with'] },
		ids: (number | string)[],
		data: Partial<T['$inferInsert']>,
		{ preload, extras, withBasePreload = true }: UpdateOptions = {}
	): Promise<T['$inferSelect'][]> {
		const mergedPreload = withBasePreload ? { ...this.basePreload, ...preload } : { ...preload }

		if (Object.keys(mergedPreload).length > 0) {
			const updatedResult = (await database
				.update(this.table)
				.set({ ...data, updatedAt: new Date() })
				.where(inArray(this.table.id, ids))
				.returning()) as T['$inferSelect'][]

			if (updatedResult.length === 0) {
				throw new Error('Failed to update resources')
			}

			const { name } = getTableConfig(this.table)
			const tableName = camelCase(name)

			const results = await (database.query[tableName as keyof typeof database.query] as any).findMany({
				where: inArray(
					this.table.id,
					updatedResult.map((r) => r.id)
				),
				with: preload,
				extras,
			})

			return results
		} else {
			const results = (await database
				.update(this.table)
				.set({ ...data, updatedAt: new Date() })
				.where(inArray(this.table.id, ids))
				.returning()) as T['$inferSelect'][]

			return results
		}
	}

	static async updateAll<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		data: Partial<T['$inferInsert']>,
		{ filters = [], withDeleted = false }: UpdateAllOptions = {}
	): Promise<T['$inferSelect'][]> {
		const softDeletedConditions: SQL[] = []
		const conditions: SQL[] = []

		// Soft Deleted Conditions
		if (!withDeleted) {
			softDeletedConditions.push(isNull(this.table.deletedAt))
		}

		// Filters
		for (const filter of filters) {
			if (filter) {
				conditions.push(filter)
			}
		}

		const results = (await database
			.update(this.table)
			.set({ ...data, updatedAt: new Date() } as Partial<T['$inferInsert']>)
			.where(and(...conditions))
			.returning()) as T['$inferSelect'][]

		return results
	}

	// Upsert - Insert if not exists, update if exists
	static async upsert<T extends PgTable>(
		this: {
			table: SoftDeleteTable<T>
			basePreload: DBQueryConfig['with']
			findBy: (
				this: { table: SoftDeleteTable<T> },
				column: T[keyof T],
				value: any
			) => Promise<T['$inferSelect'] | null>
			update: (
				this: { table: SoftDeleteTable<T> },
				id: number | string,
				data: Partial<T['$inferInsert']>,
				options: UpdateOptions
			) => Promise<T['$inferSelect']>
			create: (
				this: { table: SoftDeleteTable<T> },
				data: T['$inferInsert'],
				options: CreateOptions
			) => Promise<T['$inferSelect']>
		},
		uniqueKey: T[keyof T],
		foreignKey: T[keyof T],
		data: Partial<T['$inferInsert']>,
		{ preload, extras, withBasePreload = true }: UpsertOptions = {}
	): Promise<T['$inferSelect']> {
		const existing = await this.findBy(uniqueKey, data[foreignKey as keyof T['$inferInsert']])
		const mergedPreload = withBasePreload ? { ...this.basePreload, ...preload } : { ...preload }

		if (existing) {
			await this.update(existing.id as number | string, data, { preload: mergedPreload, extras })

			const result = await this.findBy(uniqueKey, data[foreignKey as keyof T['$inferInsert']])
			return result as T['$inferSelect']
		}

		return this.create(data, { preload: mergedPreload, extras })
	}

	// Delete
	static async delete<T extends PgTable>(this: { table: SoftDeleteTable<T> }, id: number): Promise<boolean> {
		const result = await database.delete(this.table).where(eq(this.table.id, id)).returning()
		return result.length > 0
	}

	static async deleteAll<T extends PgTable>(this: { table: SoftDeleteTable<T> }): Promise<boolean> {
		const result = await database.delete(this.table).returning()
		return result.length > 0
	}

	// Delete Many
	static async deleteMany<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		ids: number[] | string[]
	): Promise<void> {
		await database.delete(this.table).where(inArray(this.table.id, ids))
	}

	// Soft Delete
	static async softDelete<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		id: number | string
	): Promise<boolean> {
		const result: any = await database
			.update(this.table)
			.set({ deletedAt: new Date() } as Partial<T['$inferInsert']>)
			.where(eq(this.table.id, id))
			.returning()

		return result.length > 0
	}

	static async softDeleteAll<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		{ filters = [] }: SoftDeleteAllOptions = {}
	): Promise<boolean> {
		const conditions: SQL[] = []

		// Filters
		for (const filter of filters) {
			if (filter) {
				conditions.push(filter)
			}
		}

		const result = (await database
			.update(this.table)
			.set({ deletedAt: new Date() } as Partial<T['$inferInsert']>)
			.where(and(...conditions))
			.returning()) as T['$inferSelect'][]

		return result.length > 0
	}

	// Soft Delete Many
	static async softDeleteMany<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		ids: number[] | string[]
	): Promise<void> {
		await database
			.update(this.table)
			.set({ deletedAt: new Date() } as Partial<T['$inferInsert']>)
			.where(inArray(this.table.id, ids))
	}

	// Restore Soft Delete
	static async restoreSoftDelete<T extends PgTable>(this: { table: SoftDeleteTable<T> }, id: number): Promise<void> {
		await database
			.update(this.table)
			.set({ deletedAt: null } as Partial<T['$inferInsert']>)
			.where(eq(this.table.id, id))
	}

	// Restore Soft Delete Many
	static async restoreSoftDeleteMany<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		ids: number[]
	): Promise<void> {
		await database
			.update(this.table)
			.set({ deletedAt: null } as Partial<T['$inferInsert']>)
			.where(inArray(this.table.id, ids))
	}

	// Count
	static async count<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		{ filters = [], withDeleted = false }: CountOptions = {}
	): Promise<number> {
		const softDeletedConditions: SQL[] = []
		const conditions: SQL[] = []

		// Soft Deleted Conditions
		if (!withDeleted) {
			softDeletedConditions.push(isNull(this.table.deletedAt))
		}

		// Filters
		for (const filter of filters) {
			if (filter) {
				conditions.push(filter)
			}
		}

		const count = await database.$count(this.table, and(...softDeletedConditions, ...conditions))

		return count
	}

	// Exists
	static async exists<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		id: number | string,
		{ filters = [], withDeleted = false }: ExistsOptions = {}
	): Promise<boolean> {
		const softDeletedConditions: SQL[] = []
		const conditions: SQL[] = [eq(this.table.id, id)]

		// Soft Deleted Conditions
		if (!withDeleted) {
			softDeletedConditions.push(isNull(this.table.deletedAt))
		}

		// Filters
		for (const filter of filters) {
			if (filter) {
				conditions.push(filter)
			}
		}

		const count = await database.$count(this.table, and(...softDeletedConditions, ...conditions))
		return count > 0
	}

	// Touch
	static async touch<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		id: number | string,
		column: T[keyof T]
	) {
		const columnName = (column as Column).name

		const result = await database
			.update(this.table)
			.set({ [columnName]: new Date() } as any)
			.where(eq(this.table.id, id))
			.returning()

		return result
	}

	// Touch Many
	static async touchMany<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		ids: number[] | string[],
		column: T[keyof T]
	) {
		const columnName = (column as Column).name

		const results = await database
			.update(this.table)
			.set({ [columnName]: new Date() } as any)
			.where(inArray(this.table.id, ids))
			.returning()

		return results
	}

	// Increment
	static async increment<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		id: number | string,
		column: T[keyof T],
		by: number = 1
	) {
		const columnName = (column as Column).name

		const result = await database
			.update(this.table)
			.set({ [columnName]: sql`${this.table[columnName as keyof typeof this.table]} + ${by}` } as any)
			.where(eq(this.table.id, id))
			.returning()

		return result
	}

	// Increment Many
	static async incrementMany<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		ids: number[] | string[],
		column: T[keyof T],
		by: number = 1
	) {
		const columnName = (column as Column).name

		const results = await database
			.update(this.table)
			.set({ [columnName]: sql`${this.table[columnName as keyof typeof this.table]} + ${by}` } as any)
			.where(inArray(this.table.id, ids))
			.returning()

		return results
	}

	// Decrement
	static async decrement<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		id: number | string,
		column: T[keyof T],
		by: number = 1
	) {
		const columnName = (column as Column).name

		const result = await database
			.update(this.table)
			.set({ [columnName]: sql`${this.table[columnName as keyof typeof this.table]} - ${by}` } as any)
			.where(eq(this.table.id, id))
			.returning()

		return result
	}

	// Decrement Many
	static async decrementMany<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		ids: number[] | string[],
		column: T[keyof T],
		by: number = 1
	) {
		const columnName = (column as Column).name

		const results = await database
			.update(this.table)
			.set({ [columnName]: sql`${this.table[columnName as keyof typeof this.table]} - ${by}` } as any)
			.where(inArray(this.table.id, ids))
			.returning()

		return results
	}

	// Toggle
	static async toggle<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		id: number | string,
		column: T[keyof T]
	) {
		const columnName = (column as Column).name

		const result = await database
			.update(this.table)
			.set({ [columnName]: sql`NOT ${this.table[columnName as keyof typeof this.table]}` } as any)
			.where(eq(this.table.id, id))
			.returning()

		return result
	}

	// Toggle Many
	static async toggleMany<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		ids: number[] | string[],
		column: T[keyof T]
	) {
		const columnName = (column as Column).name

		const results = await database
			.update(this.table)
			.set({ [columnName]: sql`NOT ${this.table[columnName as keyof typeof this.table]}` } as any)
			.where(inArray(this.table.id, ids))
			.returning()

		return results
	}

	static async false<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		id: number | string,
		column: T[keyof T]
	) {
		const columnName = (column as Column).name

		const result = await database
			.update(this.table)
			.set({ [columnName]: false } as any)
			.where(eq(this.table.id, id))
			.returning()
		return result
	}

	static async falseMany<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		ids: number[] | string[],
		column: T[keyof T]
	) {
		const columnName = (column as Column).name

		const results = await database
			.update(this.table)
			.set({ [columnName]: false } as any)
			.where(inArray(this.table.id, ids))
			.returning()
		return results
	}

	static async true<T extends PgTable>(this: { table: SoftDeleteTable<T> }, id: number | string, column: T[keyof T]) {
		const columnName = (column as Column).name

		const result = await database
			.update(this.table)
			.set({ [columnName]: true } as any)
			.where(eq(this.table.id, id))
			.returning()
		return result
	}

	static async trueMany<T extends PgTable>(
		this: { table: SoftDeleteTable<T> },
		ids: number[] | string[],
		column: T[keyof T]
	) {
		const columnName = (column as Column).name

		const results = await database
			.update(this.table)
			.set({ [columnName]: true } as any)
			.where(inArray(this.table.id, ids))
			.returning()
		return results
	}

	static async isTrue<T extends PgTable>(
		this: {
			table: SoftDeleteTable<T>
			findBy: (
				this: { table: SoftDeleteTable<T> },
				column: T[keyof T],
				value: any
			) => Promise<T['$inferSelect'] | null>
		},
		id: string | number,
		column: T[keyof T]
	): Promise<boolean> {
		const columnName = (column as Column).name
		const result = await this.findBy(column, id)
		return result?.[columnName as keyof T['$inferSelect']] === true
	}

	static async isTrueMany<T extends PgTable>(
		this: {
			table: SoftDeleteTable<T>
			findAll: (this: { table: SoftDeleteTable<T> }, options: FindAllOptions<T>) => Promise<T['$inferSelect'][]>
		},
		ids: number[] | string[],
		column: T[keyof T]
	) {
		const columnName = (column as Column).name
		const results = await this.findAll({ filters: [inArray(this.table.id, ids)] })
		return results.map((result) => result[columnName as keyof T['$inferSelect']])
	}

	static async isFalse<T extends PgTable>(
		this: {
			table: SoftDeleteTable<T>
			findBy: (
				this: { table: SoftDeleteTable<T> },
				column: T[keyof T],
				value: any
			) => Promise<T['$inferSelect'] | null>
		},
		id: string | number,
		column: T[keyof T]
	): Promise<boolean> {
		const columnName = (column as Column).name
		const result = await this.findBy(column, id)
		return result?.[columnName as keyof T['$inferSelect']] === false
	}

	static async isFalseMany<T extends PgTable>(
		this: {
			table: SoftDeleteTable<T>
			findAll: (this: { table: SoftDeleteTable<T> }, options: FindAllOptions<T>) => Promise<T['$inferSelect'][]>
		},
		ids: number[] | string[],
		column: T[keyof T]
	) {
		const columnName = (column as Column).name
		const results = await this.findAll({ filters: [inArray(this.table.id, ids)] })
		return results.map((result) => result[columnName as keyof T['$inferSelect']])
	}
}
