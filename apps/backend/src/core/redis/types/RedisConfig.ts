import type { RedisOptions } from 'ioredis'

export type RedisConfig = {
	activeConnection: string
	connections: {
		[key: string]: RedisOptions
	}
}
