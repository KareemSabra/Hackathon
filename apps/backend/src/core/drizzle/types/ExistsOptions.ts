import type { SQL } from 'drizzle-orm'

export type ExistsOptions = {
	filters?: (SQL | undefined)[]
	withDeleted?: boolean
}
