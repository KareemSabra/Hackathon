type DateDifferenceOptions = {
	startDate: Date
	endDate: Date
	message?: string
}

export function dateDifference({
	startDate,
	endDate,
	message = 'Start date must be before end date',
}: DateDifferenceOptions) {
	return async ({ issues }: any) => {
		if (startDate > endDate) {
			issues.push({
				code: 'custom',
				message,
			})
			return false
		}
		return true
	}
}
