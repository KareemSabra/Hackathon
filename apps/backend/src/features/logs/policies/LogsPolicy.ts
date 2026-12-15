import { LogPermission } from '../enums/LogPermission'

import type { BouncerContext } from '@/core/bouncer/types/BouncerContext'

export default class LogsPolicy {
	constructor(protected context: BouncerContext) {}

	public async canList(): Promise<boolean> {
		return await this.context.authUser.authorize(LogPermission.List)
	}

	public async canShow(): Promise<boolean> {
		return await this.context.authUser.authorize(LogPermission.Show)
	}
}
