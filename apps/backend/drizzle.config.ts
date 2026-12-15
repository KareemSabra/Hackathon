import { defineConfig } from 'drizzle-kit'

import { env } from '@/core/env'

export default defineConfig({
	strict: true,
	verbose: true,
	dialect: 'postgresql',
	schema: './src/features/**/schemas/*.ts',
	out: './src/database/migrations',
	casing: 'snake_case',
	dbCredentials: {
		url: env.get('DATABASE_URL'),
	},
	migrations: {
		table: 'migrations',
		schema: 'public',
		prefix: 'timestamp',
	},
})
