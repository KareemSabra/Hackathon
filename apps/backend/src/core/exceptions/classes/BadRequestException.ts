type BadRequestExceptionConstructor = {
	message: string
	error: unknown
}

export default class BadRequestException extends Error {
	constructor({ message, error }: BadRequestExceptionConstructor) {
		super()
		this.message = message
		this.error = error
	}

	name: string = 'BAD_REQUEST_EXCEPTION'
	message: string = this.message
	error: unknown = null
}
