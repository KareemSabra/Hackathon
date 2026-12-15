type PastDateOptions = {
	message?: string
}

export function pastDate({ message }: PastDateOptions = {}) {
	return async ({ value, issues }: any) => {
		if (!value) {
			return
		}

		if (new Date(value) > new Date()) {
			issues.push({
				input: value,
				code: 'custom',
				message: message ?? 'The date must be in the past.',
			})
		}

		return value
	}
}
