import type { AuthConfig } from '@/core/authentication/types/AuthConfig'
import { users } from '@/features/users/schemas/users'

export const authConfig: AuthConfig = {
	users: {
		loginColumns: [users.email, users.username, users.phone],
		resetPasswordColumns: [users.email],
		tokenStorageKey: 'users_api_tokens',
		tokenName: 'User API Token',
		tokenType: 'bearer',
		accessTokenTTL: 86_400,
		persistentTokenTTL: 604_800_000,
	},
}
