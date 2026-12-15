import { camelCase } from 'change-case'
import type { DurationLikeObject } from 'luxon'
import { DateTime, Duration } from 'luxon'

import { LogFieldType } from '@/enums/FieldType'

/**
 * Converts a time unit to another time unit.
 * @param value - The value to convert.
 * @param timeUnit - The time unit to convert from.
 * @param convertTo - The time unit to convert to.
 * @returns The converted value.
 * @example
 * const days = convertTimeUnitToDays(7, 'weeks'); // Returns 49 (7 weeks * 7 days)
 * const hours = convertTimeUnitToDays(2, 'months'); // Returns ~60 (2 months * 30 days)
 * const minutes = convertTimeUnitToDays(1, 'year'); // Returns 365
 */
export function convertTime(
	value: number,
	timeUnit: keyof DurationLikeObject,
	convertTo: keyof DurationLikeObject
): number {
	const duration = Duration.fromObject({ [timeUnit]: value })
	return duration.as(convertTo)
}

export function getDifferences<T extends object>(
	oldObject: T,
	newObject: T,
	options?: { useMatchKeys: boolean }
): { field: string; oldValue: any; newValue: any }[] {
	const useMatchKeys = options?.useMatchKeys ?? true
	const differences: { field: string; oldValue: any; newValue: any }[] = []
	const convertedNewObject = useMatchKeys
		? Object.fromEntries(Object.entries(newObject).map(([key, value]) => [camelCase(key), value]))
		: newObject

	for (const [key, newValue] of Object.entries(convertedNewObject)) {
		const oldValue = useMatchKeys ? oldObject[camelCase(key) as keyof T] : oldObject[key as keyof T]

		if (oldValue !== newValue) {
			differences.push({
				field: key,
				oldValue,
				newValue,
			})
		}
	}
	return differences
}

export function typeDetector(value: any): LogFieldType {
	if (typeof value === 'number') {
		return LogFieldType.Number
	}

	if (typeof value === 'boolean') {
		return LogFieldType.Boolean
	}

	if (value instanceof Date || DateTime.fromISO(value).isValid) {
		return LogFieldType.Date
	}

	if (/^https?:\/\/\S+/.test(value)) {
		return LogFieldType.URL
	}

	return LogFieldType.Text
}

/**
 * Checks if items from the first array exist in the second array
 * @param firstArray The array to check items from
 * @param secondArray The array to check against
 * @param compareFunction Optional function to customize comparison logic
 * @returns Array of items from the first array that exist in the second array
 */
export function findExistingItems<T, U>(
	firstArray: T[],
	secondArray: U[],
	compareFunction: (firstItem: T, secondItem: U) => boolean
): T[] {
	return firstArray.filter((firstItem) => secondArray.some((secondItem) => compareFunction(firstItem, secondItem)))
}

export async function convertFileToBase64(url: string): Promise<string> {
	const fileRes = await fetch(url)
	const arrayBuffer = await fileRes.arrayBuffer()
	const buffer = Buffer.from(arrayBuffer)
	const mimeType = fileRes.headers.get('content-type')
	const base64 = `data:${mimeType};base64,${buffer.toString('base64')}`
	return base64
}

export function getChartRange({
	min,
	max,
	defaultMin = 0,
	defaultMax = 100_000,
}: {
	min?: number
	max?: number
	defaultMin?: number
	defaultMax?: number
}): { min: number; max: number; defaultMin: number; defaultMax: number } {
	let minValue = Math.min(min ?? defaultMin, defaultMin)
	let maxValue = Math.max(max ?? defaultMax, defaultMax)

	if (min !== undefined && max !== undefined) {
		const padding = (max - min) * 0.1
		minValue = minValue - padding
		maxValue = maxValue + padding
	}

	return { min: minValue, max: maxValue, defaultMin, defaultMax }
}

/**
 * Calculates and returns a human-readable duration between two dates, localized to a specified language.
 *
 * @param {Object} params - The parameters for the function.
 * @param {string} [params.locale='en'] - The locale to use for formatting the duration. Defaults to 'en'.
 * @param {Date} params.start - The start date of the duration.
 * @param {Date} params.end - The end date of the duration.
 * @returns {string} A string representing the duration between the start and end dates, formatted in a human-readable way.
 */
export function getLocalizedDuration({
	locale = 'en',
	start,
	end,
}: {
	locale?: string
	start: Date
	end: Date
}): string {
	const localeOption = locale === 'ar' ? 'ar-EG' : 'en-US'

	const startDate = DateTime.fromJSDate(start).setLocale(localeOption)
	const endDate = DateTime.fromJSDate(end).setLocale(localeOption)

	const duration = endDate.diff(startDate, ['days', 'hours']).toHuman({
		listStyle: 'long',
		unitDisplay: 'long',
	})

	return duration
}
