import type { users } from '@/features/users/schemas/users'

export type AuthConfig = {
	users: {
		loginColumns: (typeof users)[keyof typeof users][]
		resetPasswordColumns: (typeof users)[keyof typeof users][]
		tokenType: 'bearer'
		tokenStorageKey: string
		tokenName: string
		accessTokenTTL: number
		persistentTokenTTL: number
	}
}
