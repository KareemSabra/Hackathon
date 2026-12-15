import { and, eq } from 'drizzle-orm'

import { requestConfig } from '../../constants/requestConfig'
import { RequestStatus } from '../../enums/RequestStatus'
import { RequestType } from '../../enums/RequestType'
import RequestsPolicy from '../../policies/RequestsPolicy'
import Requests from '../../repositories/Requests'
import { requests } from '../../schemas/requests'
import RequestsSerializer from '../../serializers/dashboard/RequestsSerializer'
import RequestNotificationsService from '../../services/RequestNotificationsService'
import RequestsService from '../../services/RequestsService'
import type { Request } from '../../types/Request'
import type { RequestPayload } from '../../types/RequestPayload'
import RequestsValidator from '../../validators/dashboard/RequestsValidator'

import { appConfig } from '@/config/appConfig'
import { OrderBy } from '@/core/database/enums/OrderBy'
import type { PaginatedResults } from '@/core/drizzle/types/PaginatedResults'
import BadRequestException from '@/core/exceptions/classes/BadRequestException'
import ForbiddenException from '@/core/exceptions/classes/ForbiddenException'
import ResourceNotFoundException from '@/core/exceptions/classes/ResourceNotFoundException'
import type { HTTPContext } from '@/core/http/types/HTTPContext'
import { LogAction } from '@/enums/Action'
import { AttachmentReferenceType } from '@/features/attachments/enums/AttachmentReferenceType'
import { LogReferenceType } from '@/features/logs/enums/LogReferenceType'
import LogService from '@/features/logs/services/LogService'
import RequestStatusHistories from '@/features/requestStatusHistory/repositories/RequestStatusHistories'
import { requestStatusHistory } from '@/features/requestStatusHistory/schemas/requestStatusHistory'
import RequestStatusHistorySerializer from '@/features/requestStatusHistory/serializers/dashboard/RequestStatusHistorySerializer'
import { users } from '@/features/users/schemas/users'

// A function on purpose: the repository mutates nested preload objects, so each query needs its own copy
const cardPreload = () => ({ requester: { with: { department: true as const } }, department: true as const })

const searchColumns = [
	{ column: requests.title },
	{ column: requests.code },
	{ column: requests.relatedRecordId },
	{ column: users.fullName, relation: { table: users, foreignKey: requests.requesterId } },
]

export default class RequestsController {
	// ----------------------------------------------------------------------------------------------------
	// MARK: Board (one page of cards per status column)
	// ----------------------------------------------------------------------------------------------------
	public static async board({ response, validator, serializer, authUser, i18n }: HTTPContext) {
		const query = await validator.validateQuery(RequestsValidator, 'board')
		const access = await RequestsService.getAccess(authUser)
		const perColumn = query.per_column ?? requestConfig.boardPerColumn

		// Each persona gets its own columns: technology people see the real statuses, others a grouped "With Tech Team"
		const columns = await Promise.all(
			RequestsPolicy.boardColumns(access).map(async (column) => {
				const results: PaginatedResults<Request> = await Requests.paginateAll({
					filters: [
						eq(requests.isDraft, false),
						...RequestsService.buildFilters(access, { ...query, status: column.id }),
					],
					orderBy: [{ column: 'id', direction: OrderBy.Desc }],
					search: { columns: searchColumns, value: query.search },
					withBasePreload: false,
					preload: cardPreload(),
					page: 1,
					perPage: perColumn,
				})

				return {
					status: { id: column.id, title: i18n.t(`enums.request_status.${column.id}`) },
					count: results.meta.total,
					has_more: results.meta.next_page !== null,
					items: await serializer.serializeMany(RequestsSerializer, 'brief', results.data),
				}
			})
		)

		return response.ok({ data: columns })
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Submission context (read-only requester, department and approving HOD shown on the form)
	// ----------------------------------------------------------------------------------------------------
	public static async context({ response, authUser }: HTTPContext) {
		const { user } = await RequestsService.getAccess(authUser)
		const hod = await RequestsService.resolveApprovingHod(user.departmentId ?? null, user.id)

		return response.ok({
			requester: { id: user.id, full_name: user.fullName, email: user.email },
			department: user.department ? { id: user.department.id, name: user.department.name } : null,
			approving_hod: hod ? { id: hod.id, full_name: hod.fullName, email: hod.email } : null,
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: List (per column "load more", and the user's drafts)
	// ----------------------------------------------------------------------------------------------------
	public static async index({ response, validator, serializer, authUser }: HTTPContext) {
		const query = await validator.validateQuery(RequestsValidator, 'list')
		const access = await RequestsService.getAccess(authUser)

		const filters = query.is_draft
			? // Drafts are only ever listed for their creator
				[eq(requests.isDraft, true), eq(requests.requesterId, access.user.id)]
			: [eq(requests.isDraft, false), ...RequestsService.buildFilters(access, query)]

		const fetched: PaginatedResults<Request> = await Requests.paginateAll({
			filters,
			orderBy: [
				{
					column: query.sort_by ?? appConfig.database.sortBy,
					direction: query.order_by ?? appConfig.database.orderBy,
				},
			],
			search: { columns: searchColumns, value: query.search },
			withBasePreload: false,
			preload: cardPreload(),
			page: query.page,
			perPage: query.per_page,
		})

		return response.ok(await serializer.serializePaginated(RequestsSerializer, 'brief', fetched))
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Show
	// ----------------------------------------------------------------------------------------------------
	public static async show({ response, validator, serializer, authUser, i18n }: HTTPContext) {
		const params = await validator.validateParam(RequestsValidator, 'show')
		const request = await RequestsController.findVisible(params.id, authUser, i18n)

		return response.ok(await serializer.serializeOne(RequestsSerializer, 'full', request))
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Create (submit, or save as a draft)
	// ----------------------------------------------------------------------------------------------------
	public static async create({ response, validator, serializer, authUser, i18n }: HTTPContext) {
		const body = (await validator.validateBody(RequestsValidator, 'create')) as RequestPayload
		const access = await RequestsService.getAccess(authUser)
		const user = access.user
		const isDraft = body.save_as_draft === true

		const created = await Requests.create({
			...RequestsService.toColumns(body),
			requesterId: user.id,
			departmentId: user.departmentId ?? null,
			isDraft,
		})

		await RequestsController.syncFiles(created.id, body, i18n)

		const request = isDraft
			? await Requests.findOrFail(created.id)
			: await RequestsController.submitAndNotify(await Requests.findOrFail(created.id), access.user, i18n)

		await LogService.logCreate<Request>({
			referenceId: request.id,
			referenceType: LogReferenceType.Request,
			userId: user.id,
			action: LogAction.Create,
			newValue: request,
		})

		return response.created({
			message: i18n.t(isDraft ? 'requests.Draft_Saved_Message' : 'requests.Request_Submitted_Message'),
			data: await serializer.serializeOne(RequestsSerializer, 'full', request),
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Update (edit until the HOD approves; submitting a draft is an update without `save_as_draft`)
	// ----------------------------------------------------------------------------------------------------
	public static async update({ response, validator, serializer, authUser, i18n }: HTTPContext) {
		const params = await validator.validateParam(RequestsValidator, 'show')
		const body = (await validator.validateBody(RequestsValidator, 'update')) as RequestPayload
		const access = await RequestsService.getAccess(authUser)

		const existing = await RequestsController.findVisible(params.id, authUser, i18n)

		if (!RequestsPolicy.canEdit(access, existing)) {
			throw new ForbiddenException({
				message: i18n.t('requests.Request_Not_Editable_Message'),
				error: 'REQUEST_NOT_EDITABLE',
			})
		}

		const keepAsDraft = body.save_as_draft === true

		if (!existing.isDraft) {
			if (keepAsDraft) {
				throw new BadRequestException({ message: i18n.t('requests.Request_Not_Draft_Message'), error: undefined })
			}

			if (body.type !== existing.type) {
				throw new BadRequestException({
					message: i18n.t('requests.Request_Type_Cannot_Change_Message'),
					error: undefined,
				})
			}
		}

		await Requests.update(existing.id, RequestsService.toColumns(body))
		await RequestsController.syncFiles(existing.id, body, i18n)

		let request = await Requests.findOrFail(existing.id)
		const isSubmittingDraft = existing.isDraft && !keepAsDraft

		if (isSubmittingDraft) {
			request = await RequestsController.submitAndNotify(request, access.user, i18n)
		}

		await LogService.logUpdate<Request>({
			referenceId: request.id,
			referenceType: LogReferenceType.Request,
			userId: access.user.id,
			action: LogAction.Update,
			oldValue: existing,
			newValue: request,
		})

		return response.ok({
			message: i18n.t(
				isSubmittingDraft
					? 'requests.Request_Submitted_Message'
					: (keepAsDraft
						? 'requests.Draft_Saved_Message'
						: 'requests.Request_Updated_Message')
			),
			data: await serializer.serializeOne(RequestsSerializer, 'full', request),
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Delete (drafts only)
	// ----------------------------------------------------------------------------------------------------
	public static async delete({ response, validator, authUser, i18n }: HTTPContext) {
		const params = await validator.validateParam(RequestsValidator, 'show')
		const access = await RequestsService.getAccess(authUser)
		const request = await RequestsController.findVisible(params.id, authUser, i18n)

		if (!RequestsPolicy.canDelete(access, request)) {
			throw new ForbiddenException({ message: i18n.t('requests.Request_Not_Draft_Message'), error: 'REQUEST_NOT_DRAFT' })
		}

		await Requests.softDelete(request.id)

		await LogService.logDelete({
			referenceId: request.id,
			referenceType: LogReferenceType.Request,
			userId: access.user.id,
			action: LogAction.Delete,
			oldValue: request,
		})

		return response.ok({ message: i18n.t('requests.Request_Deleted_Message') })
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Status history
	// ----------------------------------------------------------------------------------------------------
	public static async history({ response, validator, serializer, authUser, i18n }: HTTPContext) {
		const params = await validator.validateParam(RequestsValidator, 'show')
		const request = await RequestsController.findVisible(params.id, authUser, i18n)

		const entries = await RequestStatusHistories.findAll({
			filters: [eq(requestStatusHistory.requestId, request.id)],
			orderBy: [{ column: 'createdAt', direction: OrderBy.Asc }],
		})

		// Moves between technology statuses are not shown to people who only see "With Tech Team"
		const access = await RequestsService.getAccess(authUser)
		const visible = entries.filter(
			(entry) =>
				!entry.fromStatus ||
				RequestsPolicy.displayStatus(access, entry.fromStatus) !== RequestsPolicy.displayStatus(access, entry.toStatus)
		)

		return response.ok({ data: await serializer.serializeMany(RequestStatusHistorySerializer, 'brief', visible) })
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Decisions (HOD approves/rejects, then the Head of Technology approves/declines)
	// ----------------------------------------------------------------------------------------------------
	public static async hodDecision(context: HTTPContext) {
		return RequestsController.decide(context, 'hod')
	}

	public static async techDecision(context: HTTPContext) {
		return RequestsController.decide(context, 'tech')
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Move (technology statuses, close, decline)
	// ----------------------------------------------------------------------------------------------------
	public static async move({ response, validator, serializer, authUser, i18n }: HTTPContext) {
		const params = await validator.validateParam(RequestsValidator, 'show')
		const body = await validator.validateBody(RequestsValidator, 'move')
		const access = await RequestsService.getAccess(authUser)
		const existing = await RequestsController.findVisible(params.id, authUser, i18n)

		if (!RequestsPolicy.moveTargets(access, existing).includes(body.status)) {
			throw new ForbiddenException({
				message: i18n.t('requests.Move_Not_Allowed_Message'),
				error: 'REQUEST_MOVE_FORBIDDEN',
			})
		}

		if (RequestsPolicy.moveNeedsReason(existing.status, body.status) && !body.reason?.trim()) {
			throw new BadRequestException({ message: i18n.t('requests.Validation.Reason_Required'), error: undefined })
		}

		const request = await RequestsService.transition(existing, body.status, access.user, body.reason)

		if (!request) {
			throw new BadRequestException({ message: i18n.t('requests.Move_Conflict_Message'), error: undefined })
		}

		await LogService.logUpdate<Request>({
			referenceId: request.id,
			referenceType: LogReferenceType.Request,
			userId: access.user.id,
			action: LogAction.Update,
			oldValue: existing,
			newValue: request,
		})

		// The requester only sees "With Tech Team" until the request is closed or declined, so only those are announced
		if (body.status === RequestStatus.Closed || body.status === RequestStatus.DeclinedDeferred) {
			void RequestNotificationsService.notifyDecision(request, access.user, body.reason, [], i18n).catch(() => {})
		}

		return response.ok({
			message: i18n.t('requests.Request_Moved_Message'),
			data: await serializer.serializeOne(RequestsSerializer, 'full', request),
		})
	}

	private static async decide(
		{ response, validator, serializer, authUser, i18n }: HTTPContext,
		stage: 'hod' | 'tech'
	) {
		const params = await validator.validateParam(RequestsValidator, 'show')
		const body = (await validator.validateBody(
			RequestsValidator,
			stage === 'hod' ? 'hodDecision' : 'techDecision'
		)) as { decision: 'approve' | 'reject' | 'decline'; reason?: string | null }

		const access = await RequestsService.getAccess(authUser)
		const existing = await RequestsController.findVisible(params.id, authUser, i18n)

		const allowed =
			stage === 'hod' ? RequestsPolicy.canHodDecide(access, existing) : RequestsPolicy.canTechDecide(access, existing)

		if (!allowed) {
			throw new ForbiddenException({
				message: i18n.t('requests.Decision_Not_Allowed_Message'),
				error: 'REQUEST_DECISION_FORBIDDEN',
			})
		}

		const toStatus = RequestsService.decisionStatus(body.decision, stage)
		const request = await RequestsService.transition(existing, toStatus, access.user, body.reason)

		if (!request) {
			throw new BadRequestException({ message: i18n.t('requests.Decision_Already_Made_Message'), error: undefined })
		}

		await LogService.logUpdate<Request>({
			referenceId: request.id,
			referenceType: LogReferenceType.Request,
			userId: access.user.id,
			action: LogAction.Update,
			oldValue: existing,
			newValue: request,
		})

		// Not awaited on purpose: emails never delay (or fail) the decision
		void (async () => {
			const techHeads = toStatus === RequestStatus.PendingTechReview ? await RequestsService.findTechHeads() : []

			await RequestNotificationsService.notifyDecision(request, access.user, body.reason, techHeads, i18n)
		})().catch(() => {})

		const messages = {
			[RequestStatus.PendingTechReview]: 'requests.Hod_Approved_Message',
			[RequestStatus.HodRejection]: 'requests.Hod_Rejected_Message',
			[RequestStatus.UnderAssessment]: 'requests.Tech_Approved_Message',
			[RequestStatus.DeclinedDeferred]: 'requests.Tech_Declined_Message',
		} as Partial<Record<RequestStatus, string>>

		return response.ok({
			message: i18n.t(messages[toStatus] ?? 'requests.Request_Updated_Message'),
			data: await serializer.serializeOne(RequestsSerializer, 'full', request),
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Helpers
	// ----------------------------------------------------------------------------------------------------
	/** Loads a request the authenticated user is allowed to see; anything else is reported as not found. */
	public static async findVisible(id: string, authUser: HTTPContext['authUser'], i18n: HTTPContext['i18n']) {
		const access = await RequestsService.getAccess(authUser)

		const request = await Requests.findFirst({
			filters: [and(eq(requests.id, id), RequestsService.visibilityFilter(access))],
		})

		if (!request) {
			throw new ResourceNotFoundException({ message: i18n.t('requests.Request_Not_Found_Message'), error: null })
		}

		return request as Request
	}

	private static async syncFiles(requestId: string, body: RequestPayload, i18n: HTTPContext['i18n']) {
		const isDefect = body.type === RequestType.Defect

		await RequestsService.syncAttachments(
			requestId,
			isDefect ? AttachmentReferenceType.RequestEvidence : AttachmentReferenceType.RequestSupporting,
			isDefect ? body.evidence_ids : body.supporting_ids,
			i18n
		)
	}

	private static async submitAndNotify(request: Request, user: Parameters<typeof RequestsService.submit>[1], i18n: HTTPContext['i18n']) {
		const submitted = (await RequestsService.submit(request, user)) as Request

		// Not awaited on purpose: emails never delay (or fail) the submission
		void RequestNotificationsService.notifySubmitted(submitted, i18n)

		return submitted
	}
}
