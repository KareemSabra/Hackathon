interface DistinctOptions {
	message?: string
}

export function distinct({ message }: DistinctOptions = {}) {
	return ({ value, issues }: any) => {
		const uniqueSize = new Set(value).size

		if (uniqueSize !== value.length) {
			issues.push({
				code: 'custom',
				message: message ?? 'Array contains duplicate items',
			})
		}

		return value
	}
}
