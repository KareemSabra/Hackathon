import type { BouncerContext } from '@/core/bouncer/types/BouncerContext'
import { AccessLevel } from '@/features/access/enums/AccessLevel'
import AccessService from '@/features/access/services/AccessService'

export default class LogsPolicy {
	constructor(protected context: BouncerContext) {}

	/**
	 * Super admins and department heads may read audit logs; the results are scoped to their access level
	 * (`AccessService.logsScope`). Regular users have no access.
	 */
	public async canList(): Promise<boolean> {
		return await this.canRead()
	}

	public async canShow(): Promise<boolean> {
		return await this.canRead()
	}

	private async canRead(): Promise<boolean> {
		const access = await AccessService.resolve(this.context.authUser)

		return access.level !== AccessLevel.User
	}
}
