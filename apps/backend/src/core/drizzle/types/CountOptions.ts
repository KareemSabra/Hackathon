import type { SQL } from 'drizzle-orm'

export type CountOptions = {
	filters?: (SQL | undefined)[]
	withDeleted?: boolean
}
