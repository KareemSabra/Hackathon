import { and, eq } from 'drizzle-orm'

import RequestComments from '../../repositories/RequestComments'
import { requestComments } from '../../schemas/requestComments'
import RequestCommentsSerializer from '../../serializers/dashboard/RequestCommentsSerializer'
import type { RequestComment } from '../../types/RequestComment'
import RequestCommentsValidator from '../../validators/dashboard/RequestCommentsValidator'

import { OrderBy } from '@/core/database/enums/OrderBy'
import ForbiddenException from '@/core/exceptions/classes/ForbiddenException'
import ResourceNotFoundException from '@/core/exceptions/classes/ResourceNotFoundException'
import type { HTTPContext } from '@/core/http/types/HTTPContext'
import { LogAction } from '@/enums/Action'
import { LogReferenceType } from '@/features/logs/enums/LogReferenceType'
import LogService from '@/features/logs/services/LogService'
import RequestsController from '@/features/requests/controllers/dashboard/RequestsController'
import RequestsPolicy from '@/features/requests/policies/RequestsPolicy'
import RequestsService from '@/features/requests/services/RequestsService'
import RequestsValidator from '@/features/requests/validators/dashboard/RequestsValidator'

export default class RequestCommentsController {
	// ----------------------------------------------------------------------------------------------------
	// MARK: List comments of a request (oldest first, like a thread)
	// ----------------------------------------------------------------------------------------------------
	public static async index({ response, validator, serializer, authUser, i18n }: HTTPContext) {
		const params = await validator.validateParam(RequestsValidator, 'show')
		const query = await validator.validateQuery(RequestCommentsValidator, 'list')
		const request = await RequestsController.findVisible(params.id, authUser, i18n)

		const fetched = await RequestComments.paginateAll({
			filters: [eq(requestComments.requestId, request.id), query.kind ? eq(requestComments.kind, query.kind) : undefined],
			orderBy: [{ column: 'id', direction: OrderBy.Asc }],
			page: query.page,
			perPage: query.per_page ?? 50,
		})

		const withRequest = { ...fetched, data: fetched.data.map((comment) => ({ ...comment, request })) as RequestComment[] }

		return response.ok(await serializer.serializePaginated(RequestCommentsSerializer, 'brief', withRequest))
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Create
	// ----------------------------------------------------------------------------------------------------
	public static async create({ response, validator, serializer, authUser, i18n }: HTTPContext) {
		const params = await validator.validateParam(RequestsValidator, 'show')
		const body = await validator.validateBody(RequestCommentsValidator, 'create')
		const access = await RequestsService.getAccess(authUser)
		const request = await RequestsController.findVisible(params.id, authUser, i18n)

		if (!RequestsPolicy.canComment(access, request)) {
			throw new ForbiddenException({
				message: i18n.t('requests.Cannot_Comment_On_Draft_Message'),
				error: 'REQUEST_COMMENT_FORBIDDEN',
			})
		}

		const created = await RequestComments.create({
			requestId: request.id,
			authorId: access.user.id,
			kind: body.kind,
			body: body.body,
		})

		await LogService.logCreate<RequestComment>({
			referenceId: created.id,
			referenceType: LogReferenceType.RequestComment,
			userId: access.user.id,
			action: LogAction.Create,
			newValue: created,
		})

		return response.created({
			message: i18n.t('requests.Comment_Created_Message'),
			data: await serializer.serializeOne(RequestCommentsSerializer, 'upserted', { ...created, request }),
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Update
	// ----------------------------------------------------------------------------------------------------
	public static async update({ response, validator, serializer, authUser, i18n }: HTTPContext) {
		const params = await validator.validateParam(RequestCommentsValidator, 'show')
		const body = await validator.validateBody(RequestCommentsValidator, 'update')
		const access = await RequestsService.getAccess(authUser)
		const { request, comment } = await RequestCommentsController.findManageable(params, authUser, i18n)

		const updated = await RequestComments.update(comment.id, { body: body.body, editedAt: new Date() })

		await LogService.logUpdate<RequestComment>({
			referenceId: comment.id,
			referenceType: LogReferenceType.RequestComment,
			userId: access.user.id,
			action: LogAction.Update,
			oldValue: comment,
			newValue: updated,
		})

		return response.ok({
			message: i18n.t('requests.Comment_Updated_Message'),
			data: await serializer.serializeOne(RequestCommentsSerializer, 'upserted', { ...updated, request }),
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Delete
	// ----------------------------------------------------------------------------------------------------
	public static async delete({ response, validator, authUser, i18n }: HTTPContext) {
		const params = await validator.validateParam(RequestCommentsValidator, 'show')
		const access = await RequestsService.getAccess(authUser)
		const { comment } = await RequestCommentsController.findManageable(params, authUser, i18n)

		await RequestComments.softDelete(comment.id)

		await LogService.logDelete({
			referenceId: comment.id,
			referenceType: LogReferenceType.RequestComment,
			userId: access.user.id,
			action: LogAction.Delete,
			oldValue: comment,
		})

		return response.ok({ message: i18n.t('requests.Comment_Deleted_Message') })
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Helpers
	// ----------------------------------------------------------------------------------------------------
	/** Loads a comment of a visible request that the user may edit or delete (its author, the HOD or full access). */
	private static async findManageable(
		params: { id: string; commentId: string },
		authUser: HTTPContext['authUser'],
		i18n: HTTPContext['i18n']
	) {
		const access = await RequestsService.getAccess(authUser)
		const request = await RequestsController.findVisible(params.id, authUser, i18n)

		const comment = (await RequestComments.findFirst({
			filters: [and(eq(requestComments.id, params.commentId), eq(requestComments.requestId, request.id))],
		})) as RequestComment | null

		if (!comment) {
			throw new ResourceNotFoundException({ message: i18n.t('requests.Comment_Not_Found_Message'), error: null })
		}

		if (!RequestsPolicy.canManageComment(access, request, comment)) {
			throw new ForbiddenException({
				message: i18n.t('exceptions.Forbidden_Exception_Message'),
				error: 'ERROR_ACCESS_FORBIDDEN',
			})
		}

		return { request, comment }
	}
}
