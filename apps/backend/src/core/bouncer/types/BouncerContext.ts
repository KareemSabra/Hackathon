import type UserAuthentication from '@/core/authentication/UserAuthentication'
import type { SharedContext } from '@/core/http/types/SharedContext'
import type I18N from '@/core/i18n'

export type BouncerContext = {
	i18n: I18N
	authUser: UserAuthentication
} & SharedContext
