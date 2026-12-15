import { DateTime } from 'luxon'

export type BusinessCalendarConfig = {
	timeZone: string
	/** ISO weekdays that are working days (1 = Monday ... 7 = Sunday). */
	workDays: number[]
	/** Minutes from midnight, in the time zone. */
	workStartMinute: number
	workEndMinute: number
	/** Days off as `YYYY-MM-DD` in the time zone. */
	holidays: ReadonlySet<string>
}

/** Safety net so a broken config (no working days) can never loop forever. */
const MAX_DAYS = 3660

/**
 * Counts time only inside working hours of working days (not holidays), in the configured time zone.
 * Pure: it has no database access so it can be unit tested and used from seeders and jobs.
 */
export default class BusinessCalendar {
	constructor(private readonly config: BusinessCalendarConfig) {}

	private zoned(date: Date): DateTime {
		return DateTime.fromJSDate(date, { zone: this.config.timeZone })
	}

	isWorkingDay(day: DateTime): boolean {
		return (
			this.config.workDays.includes(day.weekday) &&
			!this.config.holidays.has(day.toISODate() ?? '') &&
			this.config.workEndMinute > this.config.workStartMinute
		)
	}

	/** Working window of the day of `day`, in wall-clock time (so it stays right across daylight saving changes). */
	private window(day: DateTime): { start: DateTime; end: DateTime } {
		const at = (minute: number) =>
			day.startOf('day').set({ hour: Math.floor(minute / 60), minute: minute % 60 })

		return { start: at(this.config.workStartMinute), end: at(this.config.workEndMinute) }
	}

	/** The moment `minutes` of working time after `from`. Starts counting at the next opening if `from` is off hours. */
	addBusinessMinutes(from: Date, minutes: number): Date {
		let cursor = this.zoned(from)
		let remaining = Math.max(0, minutes)

		for (let index = 0; index < MAX_DAYS; index++) {
			if (this.isWorkingDay(cursor)) {
				const { start, end } = this.window(cursor)
				const begin = DateTime.max(cursor, start)

				if (begin < end) {
					const available = end.diff(begin, 'minutes').minutes

					if (remaining <= available) return begin.plus({ minutes: remaining }).toJSDate()

					remaining -= available
				}
			}

			cursor = cursor.plus({ days: 1 }).startOf('day')
		}

		return cursor.toJSDate()
	}

	/** Working minutes between two moments (0 when `to` is not after `from`). */
	businessMinutesBetween(from: Date, to: Date): number {
		if (to <= from) return 0

		const end = this.zoned(to)
		let cursor = this.zoned(from)
		let total = 0

		for (let index = 0; index < MAX_DAYS && cursor <= end; index++) {
			if (this.isWorkingDay(cursor)) {
				const window = this.window(cursor)
				const begin = DateTime.max(cursor, window.start)
				const finish = DateTime.min(end, window.end)

				if (finish > begin) total += finish.diff(begin, 'minutes').minutes
			}

			cursor = cursor.plus({ days: 1 }).startOf('day')
		}

		return Math.round(total)
	}
}
