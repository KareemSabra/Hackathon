import type { DBQueryConfig } from 'drizzle-orm'

export type UpsertOptions = {
	preload?: DBQueryConfig['with']
	extras?: Record<string, unknown>
	withBasePreload?: boolean
}
