import { DepartmentPermission } from '../enums/DepartmentPermission'

import type { BouncerContext } from '@/core/bouncer/types/BouncerContext'

export default class DepartmentsPolicy {
	constructor(protected context: BouncerContext) {}

	public async canList(): Promise<boolean> {
		return await this.context.authUser.authorize(DepartmentPermission.List)
	}

	public async canShow(): Promise<boolean> {
		return await this.context.authUser.authorize(DepartmentPermission.Show)
	}

	public async canCreate(): Promise<boolean> {
		return await this.context.authUser.authorize(DepartmentPermission.Create)
	}

	public async canUpdate(): Promise<boolean> {
		return await this.context.authUser.authorize(DepartmentPermission.Update)
	}

	public async canDelete(): Promise<boolean> {
		return await this.context.authUser.authorize(DepartmentPermission.Delete)
	}

	public async canDeactivate(): Promise<boolean> {
		return await this.context.authUser.authorize(DepartmentPermission.Deactivate)
	}

	public async canActivate(): Promise<boolean> {
		return await this.context.authUser.authorize(DepartmentPermission.Activate)
	}
}