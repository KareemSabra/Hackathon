import type { ValidationError } from '../../validator/types/ValidationError'

type ValidationExceptionConstructor = {
	message: string
	error: unknown
	errors: ValidationError[]
}

export default class ValidationException extends Error {
	constructor({ message, error, errors }: ValidationExceptionConstructor) {
		super(message)
		this.error = error
		this.errors = errors
	}

	name: string = 'VALIDATION_EXCEPTION'
	message: string = this.message
	error: unknown = null
	errors: ValidationError[] = []
}
