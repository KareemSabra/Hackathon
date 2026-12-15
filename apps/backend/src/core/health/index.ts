import database from '../database'
import Redis from '../redis'

import type { ConnectionReport } from './types/ConnectionReport'
import type { HealthReport } from './types/HealthReport'
export default class Health {
	public static async check(): Promise<HealthReport> {
		const databaseReport = await this.checkDatabase()
		const redisReport = await this.checkRedis()

		return {
			healthy: databaseReport.healthy && redisReport.healthy && process.env.NODE_ENV !== undefined,
			environment: process.env.NODE_ENV,
			services: { database: databaseReport, redis: redisReport },
		}
	}

	public static async checkDatabase(): Promise<ConnectionReport> {
		try {
			await database.execute('SELECT 1')

			return {
				healthy: true,
				message: 'All connections are healthy.',
				error: null,
			}
		} catch (error) {
			return {
				healthy: false,
				message: 'Something went wrong with the database connection.',
				error,
			}
		}
	}

	public static async checkRedis(): Promise<ConnectionReport> {
		let result: ConnectionReport = {
			healthy: false,
			message: 'Something went wrong with the Redis connection.',
			error: null,
		}

		await Redis.ping((error) => {
			if (error) {
				result = {
					healthy: false,
					message: 'Something went wrong with the Redis connection.',
					error,
				}
			} else {
				result = {
					healthy: true,
					message: 'All connections are healthy.',
					error: null,
				}
			}
		})

		return result
	}
}
