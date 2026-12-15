import type { Log } from '../../types/Log'

import { asRecord, buildChanges, subjectOf } from './auditChanges'

import type { SerializerContext } from '@/core/serializer/types/SerializerContext'

export default class LogsSerializer {
	constructor(protected context: SerializerContext) {}

	private present(log: Log, includeChanges: boolean) {
		const oldRecord = asRecord(log.oldValue?.field)
		const newRecord = asRecord(log.newValue?.field)
		const referenceType = log.referenceType ?? null

		return {
			id: log.id,
			reference_id: log.referenceId,
			reference_type: this.context.localize('logs', referenceType),
			user: log.user
				? {
						id: log.user.id,
						full_name: log.user.fullName,
						email: log.user.email,
					}
				: null,
			action: this.context.localize('logs', log.action),
			// Name saved with the log (kept even if the record was renamed or deleted)
			subject: subjectOf(referenceType, newRecord ?? oldRecord),
			// Current name of the changed record and the request to open, when there is one
			record: {
				id: log.referenceId,
				label: log.record?.label ?? null,
				request_id: log.record?.requestId ?? null,
			},
			field: log.field,
			created_at: log.createdAt,
			updated_at: log.updatedAt,
			...(includeChanges
				? { changes: buildChanges(log.action, oldRecord, newRecord) }
				: {}),
		}
	}

	async summary(log: Log | null) {
		if (!log) return null
		return this.present(log, false)
	}

	async brief(log: Log | null) {
		if (!log) return null
		return this.present(log, false)
	}

	async full(log: Log | null) {
		if (!log) return null
		return this.present(log, true)
	}

	async upserted(log: Log | null) {
		if (!log) return null

		return {
			id: log.id,
			created_at: log.createdAt,
			updated_at: log.updatedAt,
		}
	}
}
