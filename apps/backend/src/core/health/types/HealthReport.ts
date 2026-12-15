import type { ConnectionReport } from './ConnectionReport'

export type HealthReport = {
	healthy: boolean
	environment: string | undefined
	services: {
		database: ConnectionReport
		redis: ConnectionReport
	}
}
