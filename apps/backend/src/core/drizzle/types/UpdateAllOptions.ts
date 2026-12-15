import type { SQL } from 'drizzle-orm'

export type UpdateAllOptions = {
	filters?: (SQL | undefined)[]
	withDeleted?: boolean
}
