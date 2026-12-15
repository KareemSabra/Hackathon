import type { RequestStatusHistory } from '../../types/RequestStatusHistory'

import type { SerializerContext } from '@/core/serializer/types/SerializerContext'

export default class RequestStatusHistorySerializer {
	constructor(protected context: SerializerContext) {}

	async brief(entry: RequestStatusHistory | null) {
		if (!entry) return null

		return {
			id: entry.id,
			request_id: entry.requestId,
			from_status: this.context.localize('enums.request_status', entry.fromStatus),
			to_status: this.context.localize('enums.request_status', entry.toStatus),
			changed_by: entry.changedBy ? { id: entry.changedBy.id, full_name: entry.changedBy.fullName } : null,
			reason: entry.reason,
			created_at: entry.createdAt,
		}
	}
}
