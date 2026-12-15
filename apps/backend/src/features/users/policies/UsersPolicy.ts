import { UserPermission } from '../enums/UserPermission'

import type { BouncerContext } from '@/core/bouncer/types/BouncerContext'

export default class UsersPolicy {
	constructor(protected context: BouncerContext) {}

	public async canList(): Promise<boolean> {
		return await this.context.authUser.authorize(UserPermission.List)
	}

	public async canShow(): Promise<boolean> {
		return await this.context.authUser.authorize(UserPermission.Show)
	}

	public async canCreate(): Promise<boolean> {
		return await this.context.authUser.authorize(UserPermission.Create)
	}

	public async canUpdate(): Promise<boolean> {
		return await this.context.authUser.authorize(UserPermission.Update)
	}

	public async canDelete(): Promise<boolean> {
		return await this.context.authUser.authorize(UserPermission.Delete)
	}

	public async canActivate(): Promise<boolean> {
		return await this.context.authUser.authorize(UserPermission.Activate)
	}

	public async canDeactivate(): Promise<boolean> {
		return await this.context.authUser.authorize(UserPermission.Deactivate)
	}
}
