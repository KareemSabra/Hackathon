import { describe, expect, it } from 'vitest'

import BusinessCalendar from './BusinessCalendar'

// Sunday to Thursday, 09:00-17:00, Cairo (UTC+2 in January, no daylight saving then)
const calendar = (holidays: string[] = []) =>
	new BusinessCalendar({
		timeZone: 'Africa/Cairo',
		workDays: [7, 1, 2, 3, 4],
		workStartMinute: 540,
		workEndMinute: 1020,
		holidays: new Set(holidays),
	})

// Cairo wall-clock helper: `at('2026-01-04', 10, 30)` is Sunday 10:30 in Cairo
const at = (day: string, hour: number, minute = 0) =>
	new Date(`${day}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+02:00`)

describe('BusinessCalendar.addBusinessMinutes', () => {
	it('adds inside the same working day', () => {
		expect(calendar().addBusinessMinutes(at('2026-01-04', 10), 120)).toEqual(at('2026-01-04', 12))
	})

	it('rolls over to the next working day', () => {
		// Sunday 16:00 + 2h = 1h left today, 1h on Monday
		expect(calendar().addBusinessMinutes(at('2026-01-04', 16), 120)).toEqual(at('2026-01-05', 10))
	})

	it('skips Friday and Saturday', () => {
		// Thursday 16:00 + 2h -> Sunday 10:00
		expect(calendar().addBusinessMinutes(at('2026-01-08', 16), 120)).toEqual(at('2026-01-11', 10))
	})

	it('starts counting at the next opening when submitted off hours', () => {
		// Friday 12:00 + 1h -> Sunday 10:00
		expect(calendar().addBusinessMinutes(at('2026-01-09', 12), 60)).toEqual(at('2026-01-11', 10))
		// Sunday 07:00 + 1h -> Sunday 10:00
		expect(calendar().addBusinessMinutes(at('2026-01-04', 7), 60)).toEqual(at('2026-01-04', 10))
	})

	it('skips holidays', () => {
		// Monday is a holiday: Sunday 16:00 + 2h -> Tuesday 10:00
		expect(calendar(['2026-01-05']).addBusinessMinutes(at('2026-01-04', 16), 120)).toEqual(at('2026-01-06', 10))
	})

	it('counts whole working days', () => {
		// 3 working days = 24h from Sunday 09:00 -> Tuesday 17:00
		expect(calendar().addBusinessMinutes(at('2026-01-04', 9), 24 * 60)).toEqual(at('2026-01-06', 17))
	})
})

describe('BusinessCalendar.businessMinutesBetween', () => {
	it('counts inside one day', () => {
		expect(calendar().businessMinutesBetween(at('2026-01-04', 10), at('2026-01-04', 12, 30))).toBe(150)
	})

	it('ignores nights and the weekend', () => {
		// Thursday 16:00 -> Sunday 10:00 = 1h + 1h
		expect(calendar().businessMinutesBetween(at('2026-01-08', 16), at('2026-01-11', 10))).toBe(120)
	})

	it('ignores holidays', () => {
		expect(calendar(['2026-01-05']).businessMinutesBetween(at('2026-01-04', 16), at('2026-01-06', 10))).toBe(120)
	})

	it('is 0 when nothing elapsed or the order is reversed', () => {
		expect(calendar().businessMinutesBetween(at('2026-01-04', 12), at('2026-01-04', 12))).toBe(0)
		expect(calendar().businessMinutesBetween(at('2026-01-04', 12), at('2026-01-04', 10))).toBe(0)
	})

	it('is the inverse of addBusinessMinutes', () => {
		const start = at('2026-01-07', 13, 15)
		const due = calendar(['2026-01-11']).addBusinessMinutes(start, 900)

		expect(calendar(['2026-01-11']).businessMinutesBetween(start, due)).toBe(900)
	})
})
