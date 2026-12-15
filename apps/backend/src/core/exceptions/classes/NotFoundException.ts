type NotFoundExceptionConstructor = {
	message: string
	error: unknown
}

export default class NotFoundException extends Error {
	constructor({ message, error }: NotFoundExceptionConstructor) {
		super()
		this.message = message
		this.error = error
	}

	name: string = 'NOT_FOUND_EXCEPTION'
	message: string = this.message
	error: unknown = null
}
