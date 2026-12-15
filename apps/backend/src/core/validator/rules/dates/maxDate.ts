type MaxDateOptions = {
	maxDate: Date
	message?: string
}

export function maxDate({ maxDate, message }: MaxDateOptions) {
	return async ({ value, issues }: any) => {
		if (!value) {
			return
		}

		if (new Date(value) > maxDate) {
			issues.push({
				input: value,
				code: 'custom',
				message: message ?? `The date must be less than or equal to ${maxDate.toISOString()}.`,
			})
		}

		return value
	}
}
