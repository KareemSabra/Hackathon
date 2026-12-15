export type BuildURLOptions = {
	domain?: string
	path: string
	params?: Record<string, unknown>
	query?: Record<string, unknown>
	isSigned?: boolean
	expiresIn?: number
}
