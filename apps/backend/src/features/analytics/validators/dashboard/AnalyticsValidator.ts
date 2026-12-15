import { z } from 'zod/v4'

import { analyticsRanges } from '../../constants/analyticsRanges'

import type { ValidatorContext } from '@/core/validator/types/ValidatorContext'

export default class AnalyticsValidator {
	constructor(protected context: ValidatorContext) {}

	overview() {
		return z.object({
			range: z.enum(Object.keys(analyticsRanges) as [keyof typeof analyticsRanges]).optional(),
		})
	}
}
