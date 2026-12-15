import type { Attachment } from '../../types/Attachment'

import type { SerializerContext } from '@/core/serializer/types/SerializerContext'

export default class AttachmentsSerializer {
	constructor(protected context: SerializerContext) {}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Summary
	// ----------------------------------------------------------------------------------------------------
	async summary(attachment: Attachment | null) {
		if (!attachment) return null

		return {
			id: attachment.id,
			reference_id: attachment.referenceId,
			reference_type: this.context.localize('attachments', attachment.referenceType),
			original_file_name: attachment.originalFileName,
			file_name: attachment.fileName,
			file_type: attachment.fileType,
			file_size: attachment.fileSize,
			file_url: attachment.fileUrl,
			content_type: attachment.contentType,
			metadata: attachment.metadata,
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Brief
	// ----------------------------------------------------------------------------------------------------
	async brief(attachment: Attachment | null) {
		if (!attachment) return null

		return {
			id: attachment.id,
			reference_id: attachment.referenceId,
			reference_type: this.context.localize('attachments', attachment.referenceType),
			original_file_name: attachment.originalFileName,
			file_name: attachment.fileName,
			file_type: attachment.fileType,
			file_size: attachment.fileSize,
			file_url: attachment.fileUrl,
			content_type: attachment.contentType,
			metadata: attachment.metadata,
			created_at: attachment.createdAt,
			updated_at: attachment.updatedAt,
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Full Details
	// ----------------------------------------------------------------------------------------------------
	async full(attachment: Attachment | null) {
		if (!attachment) return null

		return {
			id: attachment.id,
			reference_id: attachment.referenceId,
			reference_type: this.context.localize('attachments', attachment.referenceType),
			original_file_name: attachment.originalFileName,
			file_name: attachment.fileName,
			file_type: attachment.fileType,
			file_size: attachment.fileSize,
			file_url: attachment.fileUrl,
			content_type: attachment.contentType,
			metadata: attachment.metadata,
			created_at: attachment.createdAt,
			updated_at: attachment.updatedAt,
		}
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Upserted
	// ----------------------------------------------------------------------------------------------------
	async upserted(attachment: Attachment | null) {
		if (!attachment) return null

		return {
			id: attachment.id,
			reference_id: attachment.referenceId,
			reference_type: attachment.referenceType,
			original_file_name: attachment.originalFileName,
			file_name: attachment.fileName,
			file_type: attachment.fileType,
			file_size: attachment.fileSize,
			file_url: attachment.fileUrl,
			content_type: attachment.contentType,
			metadata: attachment.metadata,
			created_at: attachment.createdAt,
			updated_at: attachment.updatedAt,
		}
	}
}
