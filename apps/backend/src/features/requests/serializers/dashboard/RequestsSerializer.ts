import { eq } from 'drizzle-orm'

import { requestStatusOwners } from '../../constants/requestStatusOwners'
import { RequestStatus, WITH_TECH_TEAM } from '../../enums/RequestStatus'
import { RequestType } from '../../enums/RequestType'
import RequestsPolicy from '../../policies/RequestsPolicy'
import RequestsService from '../../services/RequestsService'
import type { Request } from '../../types/Request'
import type { RequestAccess } from '../../types/RequestAccess'

import { OrderBy } from '@/core/database/enums/OrderBy'
import type { SerializerContext } from '@/core/serializer/types/SerializerContext'
import { AttachmentReferenceType } from '@/features/attachments/enums/AttachmentReferenceType'
import AttachmentsSerializer from '@/features/attachments/serializers/dashboard/AttachmentsSerializer'
import DepartmentsSerializer from '@/features/departments/serializers/dashboard/DepartmentsSerializer'
import RequestStatusHistories from '@/features/requestStatusHistory/repositories/RequestStatusHistories'
import { requestStatusHistory } from '@/features/requestStatusHistory/schemas/requestStatusHistory'
import type { RequestStatusHistory } from '@/features/requestStatusHistory/types/RequestStatusHistory'
import SlaSerializer from '@/features/sla/serializers/dashboard/SlaSerializer'
import SlaConfigService from '@/features/sla/services/SlaConfigService'
import SlaQueryService from '@/features/sla/services/SlaQueryService'
import type { User } from '@/features/users/types/User'

export default class RequestsSerializer {
	constructor(protected context: SerializerContext) {}

	private person(user: User | null | undefined) {
		if (!user) return null

		return {
			id: user.id,
			full_name: user.fullName,
			email: user.email,
			department: user.department ? { id: user.department.id, name: user.department.name } : null,
		}
	}

	/** People who only see "With Tech Team" are told the owner is Technology, not the team inside it. */
	private owner(request: Request, access: RequestAccess) {
		const masked = RequestsPolicy.displayStatus(access, request.status) === WITH_TECH_TEAM

		return this.context.localize('enums.request_owner', masked ? 'technology' : requestStatusOwners[request.status])
	}

	/** Who decided at a stage, when and why: the latest history entry that left `from` through one of the outcomes. */
	private decision(
		history: RequestStatusHistory[],
		from: RequestStatus,
		outcomes: Partial<Record<RequestStatus, 'approved' | 'rejected' | 'declined'>>
	) {
		const entry = [...history]
			.reverse()
			.find((item) => item.fromStatus === from && outcomes[item.toStatus] !== undefined)

		if (!entry) return null

		return {
			outcome: outcomes[entry.toStatus],
			decided_by: entry.changedBy ? { id: entry.changedBy.id, full_name: entry.changedBy.fullName } : null,
			decided_at: entry.createdAt,
			reason: entry.reason,
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Brief (board cards and lists)
	// ----------------------------------------------------------------------------------------------------
	async brief(request: Request | null) {
		if (!request) return null

		const access = await RequestsService.getAccess(this.context.authUser)

		return {
			id: request.id,
			code: request.code,
			type: this.context.localize('enums.request_type', request.type),
			status: this.context.localize('enums.request_status', RequestsPolicy.displayStatus(access, request.status)),
			title: request.title,
			module: this.context.localize('enums.request_module', request.module),
			module_other: request.moduleOther,
			business_impact: this.context.localize('enums.business_impact', request.businessImpact),
			requester: this.person(request.requester),
			department: await new DepartmentsSerializer(this.context).summary(request.department ?? null),
			current_owner: this.owner(request, access),
			// Where technology people can move the request (drag and drop, status selector)
			move_targets: RequestsPolicy.moveTargets(access, request).map((status) =>
				this.context.localize('enums.request_status', status)
			),
			// The most urgent open response time of the request, `null` once nothing is running
			sla: request.isDraft
				? null
				: new SlaSerializer(this.context).summary(
						SlaQueryService.summarize(await SlaQueryService.clocksOf(request.id), access)
					),
			is_draft: request.isDraft,
			is_expedited: request.isExpedited,
			submitted_at: request.submittedAt,
			created_at: request.createdAt,
			updated_at: request.updatedAt,
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Full details
	// ----------------------------------------------------------------------------------------------------
	async full(request: Request | null) {
		if (!request) return null

		const access = await RequestsService.getAccess(this.context.authUser)
		const attachmentsSerializer = new AttachmentsSerializer(this.context)
		const files = request.attachments ?? []
		const details = request.details ?? {}

		const evidence = files.filter((file) => file.referenceType === AttachmentReferenceType.RequestEvidence)
		const supporting = files.filter((file) => file.referenceType === AttachmentReferenceType.RequestSupporting)

		const typeDetails =
			request.type === RequestType.Defect
				? {
						affected_screen: details.affectedScreen ?? null,
						steps_to_reproduce: details.stepsToReproduce ?? null,
						actual_result: details.actualResult ?? null,
						expected_result: details.expectedResult ?? null,
						issue_frequency: this.context.localize('enums.issue_frequency', details.issueFrequency),
						affected_scope: this.context.localize('enums.affected_scope', details.affectedScope),
						has_workaround: this.context.localize('enums.workaround_answer', details.hasWorkaround),
						workaround_description: details.workaroundDescription ?? null,
						device_browser: this.context.localize('enums.device_browser', details.deviceBrowser),
						additional_notes: details.additionalNotes ?? null,
					}
				: {
						current_process: details.currentProcess ?? null,
						requested_functionality: details.requestedFunctionality ?? null,
						expected_outcome: details.expectedOutcome ?? null,
						affected_departments: (details.affectedDepartments ?? []).map((department) =>
							this.context.localize('enums.affected_department', department)
						),
						preferred_delivery_date: details.preferredDeliveryDate ?? null,
						deadline_reason: details.deadlineReason ?? null,
						additional_details: details.additionalDetails ?? null,
					}

		const history = request.isDraft
			? []
			: await RequestStatusHistories.findAll({
					filters: [eq(requestStatusHistory.requestId, request.id)],
					orderBy: [{ column: 'createdAt', direction: OrderBy.Asc }],
				})

		// Every response time of the request the user may see, one entry per attempt
		const slaSerializer = new SlaSerializer(this.context)
		const slaConfig = request.isDraft ? null : await SlaConfigService.load()
		const slaStages = SlaQueryService.visibleStages(access)
		const slaClocks =
			request.isDraft || !slaConfig
				? []
				: (await SlaQueryService.clocksOf(request.id))
						.filter((clock) => slaStages.includes(clock.stage))
						.map((clock) => slaSerializer.clock(clock, slaConfig))

		return {
			...(await this.brief(request)),
			sla_clocks: slaClocks,
			sla_time_zone: slaConfig?.settings.timeZone ?? null,
			// Length of a business day in minutes, to show long durations as days
			sla_day_minutes: slaConfig ? slaConfig.settings.workEndMinute - slaConfig.settings.workStartMinute : null,
			related_record_id: request.relatedRecordId,
			hod_decision: this.decision(history as RequestStatusHistory[], RequestStatus.PendingHodApproval, {
				[RequestStatus.PendingTechReview]: 'approved',
				[RequestStatus.HodRejection]: 'rejected',
			}),
			tech_decision: this.decision(history as RequestStatusHistory[], RequestStatus.PendingTechReview, {
				[RequestStatus.UnderAssessment]: 'approved',
				[RequestStatus.DeclinedDeferred]: 'declined',
			}),
			can_hod_decide: RequestsPolicy.canHodDecide(access, request),
			can_tech_decide: RequestsPolicy.canTechDecide(access, request),
			approving_hod: this.person(request.approvingHod),
			...typeDetails,
			evidence: await Promise.all(evidence.map((file) => attachmentsSerializer.summary(file))),
			supporting_files: await Promise.all(supporting.map((file) => attachmentsSerializer.summary(file))),
			can_edit: RequestsPolicy.canEdit(access, request),
			can_delete: RequestsPolicy.canDelete(access, request),
			can_comment: RequestsPolicy.canComment(access, request),
			is_owner: RequestsPolicy.isOwner(access, request),
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Upserted
	// ----------------------------------------------------------------------------------------------------
	async upserted(request: Request | null) {
		return this.full(request)
	}
}
