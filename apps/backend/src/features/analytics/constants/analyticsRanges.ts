export type AnalyticsBucket = 'day' | 'week' | 'month'

/** Selectable time windows: how many days back they reach and how the trend charts are bucketed. */
export const analyticsRanges = {
	'7d': { days: 7, bucket: 'day' },
	'30d': { days: 30, bucket: 'day' },
	'90d': { days: 90, bucket: 'week' },
	'365d': { days: 365, bucket: 'month' },
	all: { days: null, bucket: 'month' },
} as const satisfies Record<string, { days: number | null; bucket: AnalyticsBucket }>

export type AnalyticsRange = keyof typeof analyticsRanges

export const defaultAnalyticsRange: AnalyticsRange = '30d'
