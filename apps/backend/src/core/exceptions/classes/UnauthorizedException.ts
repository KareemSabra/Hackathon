type UnauthorizedExceptionConstructor = {
	message: string
	error: unknown
}

export default class UnauthorizedException extends Error {
	constructor({ message, error }: UnauthorizedExceptionConstructor) {
		super()
		this.message = message
		this.error = error
	}

	name: string = 'UNAUTHORIZED_EXCEPTION'
	message: string = this.message
	error: unknown = null
}
