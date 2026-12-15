import type { SharedContext } from '@/core/http/types/SharedContext'
import type I18N from '@/core/i18n'

export type AuthenticationContext = SharedContext & {
	i18n: I18N
}
