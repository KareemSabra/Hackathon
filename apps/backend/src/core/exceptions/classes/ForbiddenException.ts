type ForbiddenExceptionConstructor = {
	message: string
	error: unknown
}

export default class ForbiddenException extends Error {
	constructor({ message, error }: ForbiddenExceptionConstructor) {
		super()
		this.message = message
		this.error = error
	}

	name: string = 'FORBIDDEN_EXCEPTION'
	message: string = this.message
	error: unknown = null
}
