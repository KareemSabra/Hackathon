type FutureDateOptions = {
	message?: string
}

export function futureDate({ message }: FutureDateOptions = {}) {
	return async ({ value, issues }: any) => {
		if (!value) {
			return
		}

		if (new Date(value) < new Date()) {
			issues.push({
				input: value,
				code: 'custom',
				message: message ?? 'The date must be in the future.',
			})
		}

		return value
	}
}
