import type { SQL } from 'drizzle-orm'

export type SoftDeleteAllOptions = {
	filters?: (SQL | undefined)[]
}
