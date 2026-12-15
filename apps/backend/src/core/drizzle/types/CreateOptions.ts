import type { DBQueryConfig } from 'drizzle-orm'

export type CreateOptions = {
	preload?: DBQueryConfig['with']
	extras?: Record<string, unknown>
	withBasePreload?: boolean
}
