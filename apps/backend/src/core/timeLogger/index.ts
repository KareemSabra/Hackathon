import Elysia from 'elysia'

import { logger } from '../logger'

type TimeLoggerOptions = {
	methods?: string[]
	isEnabled?: boolean
}

export const timeLogger = ({
	methods = ['GET', 'PUT', 'POST', 'DELETE'],
	isEnabled = process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'localhost',
}: TimeLoggerOptions = {}) =>
	new Elysia()
		.derive({ as: 'global' }, () => ({ start: Date.now() }))
		.onBeforeHandle({ as: 'global' }, (ctx) => {
			if (!isEnabled) return
			if (!methods.includes(ctx.request.method)) return
			logger.info(`${ctx.request.method}: ${ctx.path}`)
		})
		.onAfterHandle({ as: 'global' }, (ctx) => {
			if (!isEnabled) return
			if (!methods.includes(ctx.request.method)) return
			logger.success(
				`${ctx.request.method}: ${ctx.path} → Status: ${ctx.set.status} in ${Date.now() - ctx.start} ms`
			)
		})
		.onError({ as: 'global' }, (ctx) => {
			if (!isEnabled) return
			if (!methods.includes(ctx.request.method)) return
			logger.error(
				`${ctx.request.method}: ${ctx.path} → Status: ${ctx.set.status} in ${ctx.start ? Date.now() - ctx.start : Number.NaN} ms`
			)
		})
