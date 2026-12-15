import type { DBQueryConfig } from 'drizzle-orm'

export type LoginOption<T> = {
	columns?: (T)[keyof T][]
	preload?: DBQueryConfig['with']
	extras?: Record<string, unknown>
	rememberMe?: boolean
}
