import type { RedisConfig } from './types/RedisConfig'

const redisConfig: RedisConfig = {
	activeConnection: process.env.REDIS_CONNECTION || 'local',
	connections: {
		local: {
			db: 0,
			keyPrefix: '',
		},
		production: {
			db: 0,
			keyPrefix: '',
			tls: {
				rejectUnauthorized: false,
			},
		},
	},
}

export default redisConfig
