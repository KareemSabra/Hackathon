import { bearer } from '@elysiajs/bearer'
import Elysia from 'elysia'
import { ip } from 'elysia-ip'

import type { AuthenticationContext } from '../authentication/types/AuthenticationContext'
import UserAuthentication from '../authentication/UserAuthentication'
import Bouncer from '../bouncer'
import type { BouncerContext } from '../bouncer/types/BouncerContext'
import type { SharedContext } from '../http/types/SharedContext'
import I18N from '../i18n'
import Router from '../router'
import Serializer from '../serializer'
import type { SerializerContext } from '../serializer/types/SerializerContext'
import Validator from '../validator'
import type { ValidatorContext } from '../validator/types/ValidatorContext'

import { i18nConfig } from '@/config/i18nConfig'
import Cache from '@/core/cache'
import Environment from '@/core/env'
import Logger from '@/core/logger'
import Redis from '@/core/redis'
import Response from '@/core/response'
import Utilities from '@/core/utilities'

export const requestContextPlugin = new Elysia()
	.use(bearer())
	.use(ip())
	.decorate({
		response: new Response(),
		env: new Environment(),
		cache: new Cache({ redisConnection: Redis as any }),
		logger: new Logger({ logLevel: Bun.env.LOGGER_LEVEL }),
		utilities: new Utilities(),
	})
	.derive(
		{ as: 'global' },
		({ server, request, response, headers, bearer, body, params, query, utilities, logger, cache, env, ip }) => {
			const router = new Router(server)

			const sharedContext: SharedContext = {
				server,
				router,
				request,
				response,
				params,
				query,
				headers,
				cache,
				ip,
				body: body as Record<string, unknown>,
				env,
				logger,
				bearer,
				utilities,
			}

			// I18N
			const i18n = new I18N({
				currentLocale: headers['accept-language']?.split(',')[0] || i18nConfig.fallbackLocale,
				supportedLocales: i18nConfig.supportedLocales,
				localesDir: router.localesPath,
				showLogs: i18nConfig.showLogs,
			})

			// Authentication
			const authenticationContext: AuthenticationContext = {
				...sharedContext,
				i18n,
			}

			const authUser = new UserAuthentication(authenticationContext)

			// Bouncer
			const bouncerContext: BouncerContext = {
				...sharedContext,
				i18n,
				authUser,
			}

			const bouncer = new Bouncer(bouncerContext)

			// Validator
			const validatorContext: ValidatorContext = {
				...sharedContext,
				authUser,
				i18n,
			}

			const validator = new Validator(validatorContext)

			// Serializer
			const serializerContext: SerializerContext = {
				...sharedContext,
				authUser,
				i18n,
				localize: (localeFileName: string, id: string | null | undefined) => {
					if (!id) return null
					return { id, title: i18n.t(`${localeFileName}.${id}`) }
				},
				getLocaleString: (object: Record<'en' | 'ar', string>) => {
					return object[i18n.currentLocale as 'en' | 'ar'] || null
				},
			}

			const serializer = new Serializer(serializerContext)

			return {
				bouncer,
				validator,
				serializer,
				authUser,
				i18n,
			}
		}
	)
