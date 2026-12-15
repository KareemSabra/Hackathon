import type { LocalizedEnum } from './LocalizedEnum'
import type { LocalizedObject } from './LocalizedObject'

import type UserAuthentication from '@/core/authentication/UserAuthentication'
import type { SharedContext } from '@/core/http/types/SharedContext'
import type I18N from '@/core/i18n'

export type SerializerContext = {
	authUser: UserAuthentication
	i18n: I18N
	localize: (localeFileName: string, id: string | null | undefined) => LocalizedEnum | null
	getLocaleString: (object: LocalizedObject) => string | null
} & SharedContext
