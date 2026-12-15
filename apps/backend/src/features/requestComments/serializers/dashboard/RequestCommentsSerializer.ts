import type { RequestComment } from '../../types/RequestComment'

import type { SerializerContext } from '@/core/serializer/types/SerializerContext'
import RequestsPolicy from '@/features/requests/policies/RequestsPolicy'
import RequestsService from '@/features/requests/services/RequestsService'

export default class RequestCommentsSerializer {
	constructor(protected context: SerializerContext) {}

	async brief(comment: RequestComment | null) {
		if (!comment) return null

		const access = await RequestsService.getAccess(this.context.authUser)
		const canManage = comment.request ? RequestsPolicy.canManageComment(access, comment.request, comment) : false

		return {
			id: comment.id,
			request_id: comment.requestId,
			kind: this.context.localize('enums.request_comment_kind', comment.kind),
			body: comment.body,
			author: comment.author
				? {
						id: comment.author.id,
						full_name: comment.author.fullName,
						department: comment.author.department
							? { id: comment.author.department.id, name: comment.author.department.name }
							: null,
					}
				: null,
			is_edited: comment.editedAt !== null,
			edited_at: comment.editedAt,
			can_edit: canManage,
			can_delete: canManage,
			created_at: comment.createdAt,
		}
	}

	async upserted(comment: RequestComment | null) {
		return this.brief(comment)
	}
}
