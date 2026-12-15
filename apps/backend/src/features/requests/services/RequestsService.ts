import { and, eq, inArray, isNull, notInArray, or, sql } from 'drizzle-orm'
import type { SQL } from 'drizzle-orm'

import { requestConfig } from '../constants/requestConfig'
import { BusinessImpact } from '../enums/BusinessImpact'
import { RequestStatus, type RequestStatusFilter, techStatuses, WITH_TECH_TEAM } from '../enums/RequestStatus'
import { RequestType } from '../enums/RequestType'
import RequestsPolicy from '../policies/RequestsPolicy'
import Requests from '../repositories/Requests'
import { requests } from '../schemas/requests'
import type { Request } from '../types/Request'
import type { RequestAccess } from '../types/RequestAccess'
import type { RequestDetails } from '../types/RequestDetails'
import type { RequestPayload } from '../types/RequestPayload'

import type UserAuthentication from '@/core/authentication/UserAuthentication'
import database from '@/core/database'
import { OrderBy } from '@/core/database/enums/OrderBy'
import BadRequestException from '@/core/exceptions/classes/BadRequestException'
import type I18N from '@/core/i18n'
import { logger } from '@/core/logger'
import AccessService from '@/features/access/services/AccessService'
import type { AttachmentReferenceType } from '@/features/attachments/enums/AttachmentReferenceType'
import Attachments from '@/features/attachments/repositories/Attachments'
import { attachments } from '@/features/attachments/schemas/attachments'
import DepartmentHeads from '@/features/departmentHeads/repositories/DepartmentHeads'
import { departmentHeads } from '@/features/departmentHeads/schemas/departmentHeads'
import Departments from '@/features/departments/repositories/Departments'
import type { Department } from '@/features/departments/types/Department'
import RequestStatusHistories from '@/features/requestStatusHistory/repositories/RequestStatusHistories'
import type { SlaStatus } from '@/features/sla/enums/SlaStatus'
import RequestSlaService from '@/features/sla/services/RequestSlaService'
import SlaQueryService from '@/features/sla/services/SlaQueryService'
import Users from '@/features/users/repositories/Users'
import { users } from '@/features/users/schemas/users'
import type { User } from '@/features/users/types/User'

type RequestScope = 'mine' | 'team'

type RequestFilterOptions = {
	type?: RequestType
	module?: string
	business_impact?: BusinessImpact
	status?: RequestStatusFilter
	scope?: RequestScope
	sla?: 'on_track' | 'at_risk' | 'breached'
}

export default class RequestsService {
	// ----------------------------------------------------------------------------------------------------
	// MARK: Access
	// ----------------------------------------------------------------------------------------------------
	/** Resolves who the authenticated user is for requests (owner, HOD of which departments, full access). Cached per request. */
	static getAccess(authUser: UserAuthentication): Promise<RequestAccess> {
		// One source of truth for access levels, shared with users, departments and analytics.
		return AccessService.resolve(authUser)
	}

	/**
	 * Which requests the user may see, per persona (see `RequestsPolicy.visibleStatuses` for the statuses):
	 * - Full access roles and the Head of Technology: every submitted request
	 * - Technology staff: every submitted request, in the technology statuses only
	 * - Everyone else: their own requests and their team's (HOD), in every status (the technology ones are masked)
	 * Drafts are only ever visible to their creator.
	 */
	static visibilityFilter(access: RequestAccess): SQL | undefined {
		const me = access.user.id
		const submitted = eq(requests.isDraft, false)
		const myDrafts = and(eq(requests.requesterId, me), eq(requests.isDraft, true))

		if (access.isFullAccess || access.isTechHead) {
			return or(myDrafts, submitted)
		}

		if (access.isTech) {
			return or(myDrafts, and(submitted, inArray(requests.status, RequestsPolicy.visibleStatuses(access))))
		}

		return or(
			myDrafts,
			and(
				submitted,
				or(
					eq(requests.requesterId, me),
					access.headedDepartmentIds.length > 0 ? inArray(requests.departmentId, access.headedDepartmentIds) : undefined,
					eq(requests.approvingHodId, me)
				)
			)
		)
	}

	/** Filters shared by the board and the list (draft mode is handled by the controller). */
	static buildFilters(access: RequestAccess, query: RequestFilterOptions): (SQL | undefined)[] {
		const me = access.user.id

		let scopeFilter: SQL | undefined

		if (query.scope === 'mine') {
			scopeFilter = eq(requests.requesterId, me)
		} else if (query.scope === 'team') {
			scopeFilter =
				access.headedDepartmentIds.length > 0
					? inArray(requests.departmentId, access.headedDepartmentIds)
					: sql`false`
		}

		return [
			this.visibilityFilter(access),
			scopeFilter,
			query.type ? eq(requests.type, query.type) : undefined,
			query.module ? eq(requests.module, query.module as never) : undefined,
			query.business_impact ? eq(requests.businessImpact, query.business_impact) : undefined,
			query.sla ? SlaQueryService.requestFilter(query.sla as SlaStatus.OnTrack, access) : undefined,
			query.status === WITH_TECH_TEAM
				? inArray(requests.status, techStatuses)
				: (query.status
					? eq(requests.status, query.status)
					: undefined),
		]
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Payload mapping
	// ----------------------------------------------------------------------------------------------------
	/** Maps the validated body to the `requests` columns. Type-specific fields go to the `details` jsonb. */
	static toColumns(payload: RequestPayload) {
		const clean = <T>(value: T | null | undefined) => (value === undefined || value === '' ? null : value)

		const details: RequestDetails =
			payload.type === RequestType.Defect
				? {
						affectedScreen: clean(payload.affected_screen) ?? undefined,
						stepsToReproduce: clean(payload.steps_to_reproduce) ?? undefined,
						actualResult: clean(payload.actual_result) ?? undefined,
						expectedResult: clean(payload.expected_result) ?? undefined,
						issueFrequency: clean(payload.issue_frequency) ?? undefined,
						affectedScope: clean(payload.affected_scope) ?? undefined,
						hasWorkaround: clean(payload.has_workaround) ?? undefined,
						workaroundDescription:
							payload.has_workaround === 'yes' ? clean(payload.workaround_description) : null,
						deviceBrowser: clean(payload.device_browser) ?? undefined,
						additionalNotes: clean(payload.additional_notes),
					}
				: {
						currentProcess: clean(payload.current_process) ?? undefined,
						requestedFunctionality: clean(payload.requested_functionality) ?? undefined,
						expectedOutcome: clean(payload.expected_outcome) ?? undefined,
						affectedDepartments: clean(payload.affected_departments) ?? undefined,
						preferredDeliveryDate: clean(payload.preferred_delivery_date),
						deadlineReason: clean(payload.deadline_reason),
						additionalDetails: clean(payload.additional_details),
					}

		return {
			type: payload.type,
			title: clean(payload.title),
			module: clean(payload.module),
			moduleOther: payload.module === 'other' ? clean(payload.module_other) : null,
			businessImpact: clean(payload.business_impact),
			relatedRecordId: clean(payload.related_record_id),
			details,
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Attachments
	// ----------------------------------------------------------------------------------------------------
	/**
	 * Links the uploaded files to the request and detaches the ones that were removed. Files must be of the right
	 * reference type and either unattached or already attached to this request.
	 */
	static async syncAttachments(
		requestId: string,
		referenceType: AttachmentReferenceType,
		ids: string[] | undefined,
		i18n: I18N
	) {
		// Not sent: leave the files as they are
		if (ids === undefined) return

		if (ids.length > 0) {
			const found = await Attachments.findAll({
				filters: [
					inArray(attachments.id, ids),
					eq(attachments.referenceType, referenceType),
					or(isNull(attachments.referenceId), eq(attachments.referenceId, requestId)),
				],
			})

			if (found.length !== ids.length) {
				throw new BadRequestException({ message: i18n.t('requests.Invalid_Attachments_Message'), error: undefined })
			}

			await Attachments.updateMany(ids, { referenceId: requestId })
		}

		await Attachments.softDeleteAll({
			filters: [
				eq(attachments.referenceId, requestId),
				eq(attachments.referenceType, referenceType),
				ids.length > 0 ? notInArray(attachments.id, ids) : undefined,
			],
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Submission
	// ----------------------------------------------------------------------------------------------------
	/** Standard requests wait for the HOD, verified-by-Technology critical defects go straight to tech review. */
	static resolveSubmissionStatus(type: RequestType, businessImpact: BusinessImpact | null | undefined) {
		const isExpedited = type === RequestType.Defect && businessImpact === BusinessImpact.Critical

		return {
			isExpedited,
			status: isExpedited ? RequestStatus.PendingTechReview : RequestStatus.PendingHodApproval,
		}
	}

	/**
	 * Head of the requester's department. The person assigned on the department comes first, then any other
	 * heads of that department. Prefers someone other than the requester when more than one head exists.
	 */
	static async resolveApprovingHod(departmentId: string | null, requesterId: string): Promise<User | null> {
		if (!departmentId) return null

		const department = (await Departments.find(departmentId)) as Department | null
		const designatedHead = department?.head && department.head.isActive !== false ? department.head : null

		const heads = await DepartmentHeads.findAll({
			filters: [eq(departmentHeads.departmentId, departmentId)],
			orderBy: [{ column: 'createdAt', direction: OrderBy.Asc }],
			preload: { user: true },
		})

		const byId = new Map<string, User>()

		if (designatedHead) {
			byId.set(designatedHead.id, designatedHead)
		}

		for (const head of heads) {
			const candidate = (head as typeof head & { user?: User | null }).user

			if (candidate && candidate.isActive !== false && !byId.has(candidate.id)) {
				byId.set(candidate.id, candidate)
			}
		}

		const candidates = [...byId.values()]

		return candidates.find((candidate) => candidate.id !== requesterId) ?? candidates[0] ?? null
	}

	/** Next tracking ID, e.g. GP-000124. Only consumed on submit, so drafts never burn a number. */
	static async nextCode(): Promise<string> {
		const result = await database.execute(sql`select nextval('request_code_seq') as value`)
		const value = String(result.rows[0]?.value ?? '1')

		return `${requestConfig.codePrefix}${value.padStart(requestConfig.codeLength, '0')}`
	}

	/** Turns a draft (or a freshly created row) into a submitted request: tracking ID, routing and first history entry. */
	static async submit(request: Request, user: User): Promise<Request> {
		const departmentId = request.departmentId ?? user.departmentId ?? null
		const hod = await this.resolveApprovingHod(departmentId, request.requesterId)
		const { status, isExpedited } = this.resolveSubmissionStatus(request.type, request.businessImpact)

		const submitted = await Requests.update(request.id, {
			code: request.code ?? (await this.nextCode()),
			status,
			isExpedited,
			isDraft: false,
			departmentId,
			approvingHodId: hod?.id ?? null,
			submittedAt: new Date(),
		})

		await RequestStatusHistories.create({
			requestId: request.id,
			fromStatus: null,
			toStatus: status,
			changedById: user.id,
		})

		await this.trackSla(submitted, null, status)

		return submitted
	}

	/** Starts and stops the SLA clocks. A problem here is logged and never blocks the request itself. */
	static async trackSla(
		request: Pick<Request, 'id' | 'businessImpact' | 'code'>,
		from: RequestStatus | null,
		to: RequestStatus
	): Promise<void> {
		try {
			await RequestSlaService.onTransition({ id: request.id, businessImpact: request.businessImpact }, from, to)
		} catch (error) {
			logger.error(`Failed to update the SLA clocks of request ${request.code ?? request.id}`, error)
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Decisions (HOD and Head of Technology)
	// ----------------------------------------------------------------------------------------------------
	/**
	 * Moves a request to `toStatus` and records who did it, when and why in the status history.
	 * The update only matches while the request is still in `fromStatus`, so two simultaneous decisions cannot both win.
	 * Returns `null` when somebody else already decided.
	 */
	static async transition(
		request: Request,
		toStatus: RequestStatus,
		user: User,
		reason: string | null | undefined
	): Promise<Request | null> {
		const [updated] = await database
			.update(requests)
			.set({ status: toStatus, updatedAt: new Date() })
			.where(and(eq(requests.id, request.id), eq(requests.status, request.status)))
			.returning({ id: requests.id })

		if (!updated) return null

		await RequestStatusHistories.create({
			requestId: request.id,
			fromStatus: request.status,
			toStatus,
			changedById: user.id,
			reason: reason?.trim() || null,
		})

		await this.trackSla(request, request.status, toStatus)

		return (await Requests.findOrFail(request.id)) as Request
	}

	/** Statuses reached by each decision. */
	static decisionStatus(decision: 'approve' | 'reject' | 'decline', stage: 'hod' | 'tech'): RequestStatus {
		if (stage === 'hod') {
			return decision === 'approve' ? RequestStatus.PendingTechReview : RequestStatus.HodRejection
		}

		return decision === 'approve' ? RequestStatus.UnderAssessment : RequestStatus.DeclinedDeferred
	}

	/** Active users flagged as Head of Technology (they are notified when a request reaches tech review). */
	static async findTechHeads(): Promise<User[]> {
		const heads = await Users.findAll({ filters: [eq(users.isTechHead, true), eq(users.isActive, true)] })

		return heads as User[]
	}
}
