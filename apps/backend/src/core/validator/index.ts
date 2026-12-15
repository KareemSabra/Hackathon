import type { ZodSafeParseResult, ZodType, infer as zodInfer } from 'zod/v4'

import type { ValidationError } from './types/ValidationError'
import type { ValidatorContext } from './types/ValidatorContext'

import ValidationException from '@/core/exceptions/classes/ValidationException'

type ValidatorClass = new (context: ValidatorContext) => any

export default class Validator {
	// --------------------------------------------------------------------------------------------
	// MARK: Constructor
	// --------------------------------------------------------------------------------------------
	constructor(protected context: ValidatorContext) {}

	// --------------------------------------------------------------------------------------------
	// MARK: Body Validation
	// --------------------------------------------------------------------------------------------
	public async validateBody<V extends ValidatorClass, S extends keyof InstanceType<V>>(
		validator: V,
		schema: S
	): Promise<zodInfer<Awaited<ReturnType<InstanceType<V>[S]>>>> {
		const finalSchema: ZodType<zodInfer<Awaited<ReturnType<InstanceType<V>[S]>>>> = await new validator(
			this.context
		)[schema]()
		const validation: ZodSafeParseResult<zodInfer<Awaited<ReturnType<InstanceType<V>[S]>>>> =
			await finalSchema.safeParseAsync(this.context.body)

		if (validation.success) {
			return validation.data
		} else {
			const validationErrors: ValidationError[] = validation.error.issues.map((issue) => ({
				field: issue.path.join('.'),
				rule: issue.code,
				message: issue.message,
			}))

			throw new ValidationException({
				message: this.context.i18n.t('exceptions.Body_Validation_Exception_Message'),
				error: validation.error,
				errors: validationErrors,
			})
		}
	}

	// --------------------------------------------------------------------------------------------
	// MARK: Param Validation
	// --------------------------------------------------------------------------------------------
	public async validateParam<V extends ValidatorClass, S extends keyof InstanceType<V>>(
		validator: V,
		schema: S
	): Promise<zodInfer<Awaited<ReturnType<InstanceType<V>[S]>>>> {
		const finalSchema: ZodType<zodInfer<Awaited<ReturnType<InstanceType<V>[S]>>>> = await new validator(
			this.context
		)[schema]()
		const validation: ZodSafeParseResult<zodInfer<Awaited<ReturnType<InstanceType<V>[S]>>>> =
			await finalSchema.safeParseAsync(this.context.params)

		if (validation.success) {
			return validation.data
		} else {
			const validationErrors: ValidationError[] = validation.error.issues.map((issue) => ({
				field: issue.path.join('.'),
				rule: issue.code,
				message: issue.message,
			}))

			throw new ValidationException({
				message: this.context.i18n.t('exceptions.Param_Validation_Exception_Message'),
				error: validation.error,
				errors: validationErrors,
			})
		}
	}

	// --------------------------------------------------------------------------------------------
	// MARK: Query Validation
	// --------------------------------------------------------------------------------------------
	public async validateQuery<V extends ValidatorClass, S extends keyof InstanceType<V>>(
		validator: V,
		schema: S
	): Promise<zodInfer<Awaited<ReturnType<InstanceType<V>[S]>>>> {
		const finalSchema: ZodType<zodInfer<Awaited<ReturnType<InstanceType<V>[S]>>>> = await new validator(
			this.context
		)[schema]()
		const validation: ZodSafeParseResult<zodInfer<Awaited<ReturnType<InstanceType<V>[S]>>>> =
			await finalSchema.safeParseAsync(this.context.query)

		if (validation.success) {
			return validation.data
		} else {
			const validationErrors: ValidationError[] = validation.error.issues.map((issue) => ({
				field: issue.path.join('.'),
				rule: issue.code,
				message: issue.message,
			}))

			throw new ValidationException({
				message: this.context.i18n.t('exceptions.Query_Validation_Exception_Message'),
				error: validation.error,
				errors: validationErrors,
			})
		}
	}

	// --------------------------------------------------------------------------------------------
	// MARK: Headers Validation
	// --------------------------------------------------------------------------------------------
	public async validateHeaders<V extends ValidatorClass, S extends keyof InstanceType<V>>(
		validator: V,
		schema: S
	): Promise<zodInfer<Awaited<ReturnType<InstanceType<V>[S]>>>> {
		const finalSchema: ZodType<zodInfer<Awaited<ReturnType<InstanceType<V>[S]>>>> = await new validator(
			this.context
		)[schema]()
		const validation: ZodSafeParseResult<zodInfer<Awaited<ReturnType<InstanceType<V>[S]>>>> =
			await finalSchema.safeParseAsync(this.context.headers)

		if (validation.success) {
			return validation.data
		} else {
			const validationErrors: ValidationError[] = validation.error.issues.map((issue) => ({
				field: issue.path.join('.'),
				rule: issue.code,
				message: issue.message,
			}))

			throw new ValidationException({
				message: this.context.i18n.t('exceptions.Query_Validation_Exception_Message'),
				error: validation.error,
				errors: validationErrors,
			})
		}
	}
}
