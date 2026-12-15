type InternalServerExceptionConstructor = {
	message: string
	error: unknown
}

export default class InternalServerException extends Error {
	constructor({ message, error }: InternalServerExceptionConstructor) {
		super()
		this.message = message
		this.error = error
	}

	name: string = 'INTERNAL_SERVER_EXCEPTION'
	message: string = this.message
	error: unknown = null
}
