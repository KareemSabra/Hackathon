import type UserAuthentication from '@/core/authentication/UserAuthentication'
import type { SharedContext } from '@/core/http/types/SharedContext'
import type I18N from '@/core/i18n'

export type ValidatorContext = {
	authUser: UserAuthentication
	i18n: I18N
} & SharedContext
