export function requiredWhen(condition: boolean) {
	return async ({ issues }: any) => {
		if (condition) {
			issues.push({
				code: 'custom',
				message: `${issues.path.toString()} is required.`,
			})
			return false
		}
		return true
	}
}
