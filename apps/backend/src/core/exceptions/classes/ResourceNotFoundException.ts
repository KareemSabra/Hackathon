type ResourceNotFoundExceptionConstructor = {
	message: string
	error: unknown
}

export default class ResourceNotFoundException extends Error {
	constructor({ message, error }: ResourceNotFoundExceptionConstructor) {
		super(message)
		this.error = error
	}

	name: string = 'Resource_NOT_FOUND_EXCEPTION'
	message: string = this.message
	error: unknown = null
}
