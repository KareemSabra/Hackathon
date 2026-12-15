import { RolePermission } from '../enums/RolePermission'

import type { BouncerContext } from '@/core/bouncer/types/BouncerContext'

export default class RolesPolicy {
	constructor(protected context: BouncerContext) {}

	public async canList(): Promise<boolean> {
		return await this.context.authUser.authorize(RolePermission.List)
	}

	public async canShow(): Promise<boolean> {
		return await this.context.authUser.authorize(RolePermission.Show)
	}

	public async canCreate(): Promise<boolean> {
		return await this.context.authUser.authorize(RolePermission.Create)
	}

	public async canUpdate(): Promise<boolean> {
		return await this.context.authUser.authorize(RolePermission.Update)
	}

	public async canDelete(): Promise<boolean> {
		return await this.context.authUser.authorize(RolePermission.Delete)
	}

	public async canDeactivate(): Promise<boolean> {
		return await this.context.authUser.authorize(RolePermission.Deactivate)
	}

	public async canActivate(): Promise<boolean> {
		return await this.context.authUser.authorize(RolePermission.Activate)
	}
}
