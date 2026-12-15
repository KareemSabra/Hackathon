type MinDateOptions = {
	minDate: Date
	message?: string
}

export function minDate({ minDate, message }: MinDateOptions) {
	return async ({ value, issues }: any) => {
		if (!value) {
			return
		}

		if (new Date(value) < minDate) {
			issues.push({
				input: value,
				code: 'custom',
				message: message ?? `The date must be greater than or equal to ${minDate.toISOString()}.`,
			})
		}

		return value
	}
}
