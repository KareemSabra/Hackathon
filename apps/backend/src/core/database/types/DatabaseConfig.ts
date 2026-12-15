import type { Casing } from 'drizzle-orm/utils'

export type DatabaseConfig = {
	casing: Casing
	logger: boolean
}
