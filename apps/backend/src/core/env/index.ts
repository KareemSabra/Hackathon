import { logger } from '../logger'

import type { Env } from '@/core/env/types/Env'
import { envSchema } from '@/schemas/envSchema'

export default class Environment {
	public get isProduction(): boolean {
		return process.env.NODE_ENV === 'production'
	}

	public get isTesting(): boolean {
		return process.env.NODE_ENV === 'testing'
	}

	public get isDevelopment(): boolean {
		return process.env.NODE_ENV === 'development'
	}

	public get isLocalhost(): boolean {
		return process.env.NODE_ENV === 'localhost'
	}

	public get currentEnv(): string {
		return process.env.NODE_ENV ?? 'development'
	}

	public get variables() {
		const parsedEnv = envSchema.safeParse(process.env)

		if (!parsedEnv.success) {
			logger.error('Invalid environment variables:', parsedEnv.error.issues)
			process.exit(1)
		}
		return parsedEnv.data
	}

	public get<K extends keyof Env>(key: K): Env[K] {
		const parsedEnv = envSchema.safeParse(process.env)

		if (!parsedEnv.success) {
			logger.error('Invalid environment variables:', parsedEnv.error.issues)
			process.exit(1)
		}

		const data = parsedEnv.data
		return data[key]
	}
}

export const env = new Environment()
