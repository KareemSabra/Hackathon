import ForbiddenException from '../exceptions/classes/ForbiddenException'

import type { AuthorizeOptions } from './types/AuthorizeOptions'
import type { BouncerContext } from './types/BouncerContext'

type BouncerClass = new (context: BouncerContext) => any

export default class Bouncer {
	constructor(protected context: BouncerContext) {}

	/**
	 * Authorize a user action against a policy
	 * @param policy The policy class to check against
	 * @param action The policy method to execute
	 * @param options Authorization options
	 * @param options.canBypass If true, bypasses the authorization check entirely. Should only be used for non-sensitive lookup/dropdown data.
	 * @example
	 * await bouncer.authorize(Policy, 'action', { canBypass: true })
	 */
	public async authorize<P extends BouncerClass, A extends keyof InstanceType<P>>(
		policy: P,
		action: A,
		options: AuthorizeOptions = {}
	): Promise<void> {
		if (options.canBypass) {
			return
		}

		const isAuthorized: boolean = await new policy(this.context)[action]()

		if (!isAuthorized) {
			throw new ForbiddenException({
				message: this.context.i18n.t('exceptions.Forbidden_Exception_Message'),
				error: 'ERROR_ACCESS_FORBIDDEN',
			})
		}
	}
}
