import Elysia from 'elysia'

import { env } from '@/core/env'
import BadRequestException from '@/core/exceptions/classes/BadRequestException'
import ForbiddenException from '@/core/exceptions/classes/ForbiddenException'
import InternalServerException from '@/core/exceptions/classes/InternalServerException'
import NotFoundException from '@/core/exceptions/classes/NotFoundException'
import ResourceNotFoundException from '@/core/exceptions/classes/ResourceNotFoundException'
import UnauthorizedException from '@/core/exceptions/classes/UnauthorizedException'
import ValidationException from '@/core/exceptions/classes/ValidationException'
import ElysiaResponse from '@/core/response'

export const errorsPlugin = new Elysia()
	.error({
		BAD_REQUEST_EXCEPTION: BadRequestException,
		UNAUTHORIZED_EXCEPTION: UnauthorizedException,
		FORBIDDEN_EXCEPTION: ForbiddenException,
		NOT_FOUND_EXCEPTION: NotFoundException,
		RESOURCE_NOT_FOUND_EXCEPTION: ResourceNotFoundException,
		VALIDATION_EXCEPTION: ValidationException,
		INTERNAL_SERVER_EXCEPTION: InternalServerException,
	})
	.onError({ as: 'global' }, ({ code, set, request, error }) => {
		const response = new ElysiaResponse()

		switch (code) {
			case 'BAD_REQUEST_EXCEPTION': {
				// Without this Elysia answers with 500 even though the body is the right error
				set.status = 400

				return response.badRequest({
					message: error.message,
					dev_error: env.isLocalhost || env.isDevelopment ? error.error : undefined,
				})
			}

			case 'UNAUTHORIZED_EXCEPTION': {
				// Without this Elysia answers with 500 even though the body is the right error
				set.status = 401

				return response.unauthorized({
					message: error.message,
					dev_error: env.isLocalhost || env.isDevelopment ? error.error : undefined,
				})
			}

			case 'FORBIDDEN_EXCEPTION': {
				// Without this Elysia answers with 500 even though the body is the right error
				set.status = 403

				return response.forbidden({
					message: error.message,
					dev_error: env.isLocalhost || env.isDevelopment ? error.error : undefined,
				})
			}

			case 'RESOURCE_NOT_FOUND_EXCEPTION': {
				// Without this Elysia answers with 500 even though the body is the right error
				set.status = 404

				return response.notFound({
					message: error.message,
					dev_error: env.isLocalhost || env.isDevelopment ? error.error : undefined,
				})
			}

			case 'NOT_FOUND_EXCEPTION':
			case 'NOT_FOUND': {
				set.status = 404

				return response.notFound({
					method: request.method,
					path: request.url,
					message: 'The requested URL was not found on this server.',
					dev_error: env.isLocalhost || env.isDevelopment ? error : undefined,
				})
			}

			case 'VALIDATION_EXCEPTION': {
				set.status = 422

				return response.unprocessableEntity({
					message: error.message,
					errors: error.errors,
					dev_error: env.isLocalhost || env.isDevelopment ? error.error : undefined,
				})
			}

			default: {
				return response.internalServerError({
					message: 'Internal server error',
					dev_error: env.isLocalhost || env.isDevelopment ? (error as any).message : undefined,
				})
			}
		}
	})
