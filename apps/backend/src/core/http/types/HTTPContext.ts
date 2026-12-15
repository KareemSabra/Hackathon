import type { Server } from 'bun'

import type UserAuthentication from '@/core/authentication/UserAuthentication'
import type Bouncer from '@/core/bouncer'
import type Cache from '@/core/cache'
import type Environment from '@/core/env'
import type I18N from '@/core/i18n'
import type Logger from '@/core/logger'
import type Response from '@/core/response'
import type Router from '@/core/router'
import type Serializer from '@/core/serializer'
import type Utilities from '@/core/utilities'
import type Validator from '@/core/validator'

export type HTTPContext = {
	server: Server | null
	router: Router
	request: Request
	response: Response
	params: Record<string, string | undefined>
	query: Record<string, string | undefined>
	headers: Record<string, string | undefined>
	body: unknown
	cache: Cache
	env: Environment
	logger: Logger
	bearer: string | undefined
	ip: string
	utilities: Utilities
	authUser: UserAuthentication
	bouncer: Bouncer
	validator: Validator
	serializer: Serializer
	i18n: I18N
}
