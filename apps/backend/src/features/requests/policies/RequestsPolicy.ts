import { RequestStatus } from '../enums/RequestStatus'
import type { PlainRequest } from '../types/PlainRequest'
import type { RequestAccess } from '../types/RequestAccess'

import type { PlainRequestComment } from '@/features/requestComments/types/PlainRequestComment'

type RequestOwnership = Pick<PlainRequest, 'requesterId' | 'departmentId' | 'approvingHodId' | 'isDraft' | 'status'>

/**
 * Requests are not guarded by role permissions (portal users have no role): access comes from owning the request
 * or being the HOD of its department. Roles with full access can view everything that was submitted.
 */
export default class RequestsPolicy {
	static isOwner(access: RequestAccess, request: RequestOwnership): boolean {
		return request.requesterId === access.user.id
	}

	static isHod(access: RequestAccess, request: RequestOwnership): boolean {
		if (request.approvingHodId === access.user.id) return true

		return Boolean(request.departmentId && access.headedDepartmentIds.includes(request.departmentId))
	}

	static canView(access: RequestAccess, request: RequestOwnership): boolean {
		// Drafts are private to their creator
		if (request.isDraft) return this.isOwner(access, request)

		return (
			this.isOwner(access, request) ||
			this.isHod(access, request) ||
			access.isFullAccess ||
			(access.isTechHead && this.isTechStage(request))
		)
	}

	/** Statuses the Head of Technology can see: everything that already passed (or skipped) the HOD. */
	static isTechStage(request: Pick<RequestOwnership, 'status'>): boolean {
		return request.status !== RequestStatus.PendingHodApproval && request.status !== RequestStatus.HodRejection
	}

	/** The HOD of the request approves or rejects it while it waits for approval. Full access roles do not decide. */
	static canHodDecide(access: RequestAccess, request: RequestOwnership): boolean {
		if (request.isDraft || request.status !== RequestStatus.PendingHodApproval) return false
		if (!this.isHod(access, request)) return false

		// A requester cannot approve their own request, unless they are the HOD assigned to it (the only HOD)
		return !this.isOwner(access, request) || request.approvingHodId === access.user.id
	}

	/** The Head of Technology approves or declines requests waiting for tech review. */
	static canTechDecide(access: RequestAccess, request: RequestOwnership): boolean {
		return !request.isDraft && request.status === RequestStatus.PendingTechReview && access.isTechHead
	}

	/** Editing is enabled until the HOD approves, by the creator or the HOD. Drafts are edited by their creator. */
	static canEdit(access: RequestAccess, request: RequestOwnership): boolean {
		if (request.isDraft) return this.isOwner(access, request)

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
