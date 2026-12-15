import { AttachmentPermission } from '../enums/AttachmentPermission'

import type { BouncerContext } from '@/core/bouncer/types/BouncerContext'

export default class AttachmentsPolicy {
	constructor(protected context: BouncerContext) {}

	public async canList(): Promise<boolean> {
		return await this.context.authUser.authorize(AttachmentPermission.List)
	}

	public async canShow(): Promise<boolean> {
		return await this.context.authUser.authorize(AttachmentPermission.Show)
	}

	public async canCreate(): Promise<boolean> {
		return await this.context.authUser.authorize(AttachmentPermission.Create)
	}

	public async canUpdate(): Promise<boolean> {
		return await this.context.authUser.authorize(AttachmentPermission.Update)
	}

	public async canDelete(): Promise<boolean> {
		return await this.context.authUser.authorize(AttachmentPermission.Delete)
	}
}
