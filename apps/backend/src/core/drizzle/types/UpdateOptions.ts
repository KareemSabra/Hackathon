import type { DBQueryConfig } from 'drizzle-orm'

export type UpdateOptions = {
	preload?: DBQueryConfig['with']
	extras?: Record<string, unknown>
	withBasePreload?: boolean
}
