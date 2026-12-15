import {
	type BoardColumnDefinition,
	RequestStatus,
	requestStatusOrder,
	techStatuses,
	WITH_TECH_TEAM,
	type RequestStatusFilter,
	technologyBoardStatuses,
} from '../enums/RequestStatus'
import type { PlainRequest } from '../types/PlainRequest'
import type { RequestAccess } from '../types/RequestAccess'

import type { PlainRequestComment } from '@/features/requestComments/types/PlainRequestComment'

type RequestOwnership = Pick<PlainRequest, 'requesterId' | 'departmentId' | 'approvingHodId' | 'isDraft' | 'status'>

/**
 * Requests are not guarded by role permissions (portal users have no role): access comes from owning the request
 * or being the HOD of its department. Roles with full access (Super Admin) can view everything that was submitted and
 * do every action: edit, comment, decide as HOD or Head of Technology, and move requests along the technology statuses.
 */
export default class RequestsPolicy {
	static isOwner(access: RequestAccess, request: RequestOwnership): boolean {
		return request.requesterId === access.user.id
	}

	static isHod(access: RequestAccess, request: RequestOwnership): boolean {
		if (request.approvingHodId === access.user.id) return true

		return Boolean(request.departmentId && access.headedDepartmentIds.includes(request.departmentId))
	}

	/** Super Admin, the Head of Technology and technology staff see the real technology statuses. */
	static seesTechStatuses(access: RequestAccess): boolean {
		return access.isFullAccess || access.isTechHead || access.isTech
	}

	/**
	 * Statuses a user can see, per persona:
	 * - Super Admin (full access) and the Head of Technology: every status
	 * - Technology staff (not the head): the technology delivery statuses, plus Closed and Declined / Deferred
	 * - Everyone else (requesters, HODs): every status, but the technology ones are shown as "With Tech Team"
	 */
	static visibleStatuses(access: RequestAccess): RequestStatus[] {
		// Closed and declined requests all went through technology, so they stay visible to tech staff
		if (access.isTech && !access.isFullAccess && !access.isTechHead) return technologyBoardStatuses

		return requestStatusOrder
	}

	/** The status as the user is allowed to see it: the technology statuses collapse into "With Tech Team". */
	static displayStatus(access: RequestAccess, status: RequestStatus): RequestStatusFilter {
		return !this.seesTechStatuses(access) && techStatuses.includes(status) ? WITH_TECH_TEAM : status
	}

	/** Board columns of the user: one per visible status, with the technology ones grouped for non-technology users. */
	static boardColumns(access: RequestAccess): BoardColumnDefinition[] {
		const columns: BoardColumnDefinition[] = []

		for (const status of this.visibleStatuses(access)) {
			const id = this.displayStatus(access, status)
			const existing = columns.find((column) => column.id === id)

			if (existing) {
				existing.statuses.push(status)
			} else {
				columns.push({ id, statuses: [status] })
			}
		}

		return columns
	}

	static canView(access: RequestAccess, request: RequestOwnership): boolean {
		// Drafts are private to their creator
		if (request.isDraft) return this.isOwner(access, request)

		if (!this.visibleStatuses(access).includes(request.status)) return false

		return (
			this.isOwner(access, request) ||
			this.isHod(access, request) ||
			access.isFullAccess ||
			access.isTechHead ||
			access.isTech
		)
	}

	/** The HOD of the request (or a full access role, who can do everything) approves or rejects it while it waits. */
	static canHodDecide(access: RequestAccess, request: RequestOwnership): boolean {
		if (request.isDraft || request.status !== RequestStatus.PendingHodApproval) return false
		if (access.isFullAccess) return true
		if (!this.isHod(access, request)) return false

		// A requester cannot approve their own request, unless they are the HOD assigned to it (the only HOD)
		return !this.isOwner(access, request) || request.approvingHodId === access.user.id
	}

	/** The Head of Technology (or a full access role) approves or declines requests waiting for tech review. */
	static canTechDecide(access: RequestAccess, request: RequestOwnership): boolean {
		return (
			!request.isDraft &&
			request.status === RequestStatus.PendingTechReview &&
			(access.isTechHead || access.isFullAccess)
		)
	}

	/** Technology people (and full access roles) move requests along the technology statuses and close them. */
	static canMove(access: RequestAccess, request: RequestOwnership): boolean {
		return !request.isDraft && techStatuses.includes(request.status) && this.seesTechStatuses(access)
	}

	/**
	 * Where a request in a technology status can go: any other technology status (also back), Closed once it is
	 * Released, or Declined / Deferred.
	 */
	static moveTargets(access: RequestAccess, request: RequestOwnership): RequestStatus[] {
		if (!this.canMove(access, request)) return []

		const targets = techStatuses.filter((status) => status !== request.status)

		if (request.status === RequestStatus.Released) targets.push(RequestStatus.Closed)

		targets.push(RequestStatus.DeclinedDeferred)

		return targets
	}

	/** Declining, or moving back to an earlier technology status, needs a reason. */
	static moveNeedsReason(from: RequestStatus, to: RequestStatus): boolean {
		if (to === RequestStatus.DeclinedDeferred) return true

		return techStatuses.includes(to) && techStatuses.indexOf(to) < techStatuses.indexOf(from)
	}

	/** Editing is enabled until the HOD approves, by the creator or the HOD (full access: always). Drafts are edited by their creator. */
	static canEdit(access: RequestAccess, request: RequestOwnership): boolean {
		if (request.isDraft) return this.isOwner(access, request)

		// Full access roles can edit a request at any stage
		if (access.isFullAccess) return true

		return (
			request.status === RequestStatus.PendingHodApproval &&
			(this.isOwner(access, request) || this.isHod(access, request))
		)
	}

	static canDelete(access: RequestAccess, request: RequestOwnership): boolean {
		return request.isDraft && this.isOwner(access, request)
	}

	static canComment(access: RequestAccess, request: RequestOwnership): boolean {
		return !request.isDraft && this.canView(access, request)
	}

	/** A comment is edited by its author; the HOD (and full access roles) moderate their team's requests. */
	static canManageComment(access: RequestAccess, request: RequestOwnership, comment: PlainRequestComment): boolean {
		if (comment.authorId === access.user.id) return true

		return this.isHod(access, request) || access.isFullAccess
	}
}
