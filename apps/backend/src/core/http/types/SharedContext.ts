import type { Server } from 'bun'

import type Cache from '@/core/cache'
import type Environment from '@/core/env'
import type Logger from '@/core/logger'
import type Response from '@/core/response'
import type Router from '@/core/router'
import type Utilities from '@/core/utilities'

export type SharedContext = {
	server: Server | null
	router: Router
	request: Request
	response: Response
	params: Record<string, string | undefined>
	query: Record<string, string | undefined>
	headers: Record<string, string | undefined>
	body: Record<string, unknown>
	cache: Cache
	env: Environment
	logger: Logger
	bearer: string | undefined
	ip: string
	utilities: Utilities
}
