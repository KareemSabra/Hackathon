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

		return this.isOwner(access, request) || this.isHod(access, request) || access.isFullAccess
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
