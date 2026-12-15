import type { slaSettings } from '../schemas/slaSettings'
import type BusinessCalendar from '../services/BusinessCalendar'

export type SlaSettings = typeof slaSettings.$inferSelect

export type SlaConfig = {
	settings: SlaSettings
	calendar: BusinessCalendar
	/** Target in business minutes, keyed by `stage:impact`. */
	targets: Map<string, number>
	holidays: string[]
}
