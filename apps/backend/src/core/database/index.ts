import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

import DrizzleLogger from '../drizzle/DrizzleLogger'

import { databaseConfig } from '@/config/databaseConfig'
import { databaseSchema } from '@/schemas/databaseSchema'

const pool = new Pool({
	connectionString: process.env.DATABASE_URL,
})

const database = drizzle(pool, {
	logger: databaseConfig.logger ? new DrizzleLogger() : false,
	casing: databaseConfig.casing,
	schema: databaseSchema,
})

export default database
