import UnauthorizedException from '@/core/exceptions/classes/UnauthorizedException'
import type { HTTPContext } from '@/core/http/types/HTTPContext'

export default class AuthMiddleware {
	static async checkAuth({ authUser, i18n }: HTTPContext) {
		const isAuthenticated = await authUser.isAuthenticated

		if (!isAuthenticated) {
			throw new UnauthorizedException({
				message: i18n.t('auth.Unauthorized_Admin_Message'),
				error: 'Unauthorized',
			})
		}
	}
}
