import RedisInstance from 'ioredis'

import { env } from '../env'

import redisConfig from './redisConfig'

const activeConnection = redisConfig.activeConnection as keyof typeof redisConfig.connections
const options = redisConfig.connections[activeConnection]

const Redis = new RedisInstance(env.get('REDIS_URL'), options)

export default Redis
