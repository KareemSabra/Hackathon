import type { BouncerContext } from '@/core/bouncer/types/BouncerContext'
import AccessService from '@/features/access/services/AccessService'

export default class LogsPolicy {
	constructor(protected context: BouncerContext) {}

	/** Audit logs are visible to super admins only. */
	public async canList(): Promise<boolean> {
		return (await AccessService.resolve(this.context.authUser)).isFullAccess
	}

	public async canShow(): Promise<boolean> {
		return (await AccessService.resolve(this.context.authUser)).isFullAccess
	}
}
