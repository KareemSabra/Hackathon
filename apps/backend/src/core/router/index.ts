import type { Server } from 'bun'

import { env } from '../env'

import type { BuildURLOptions } from './types/BuildURLOptions'
import type { SignURLOptions } from './types/SignURLOptions'
import type { VerifyURLOptions } from './types/VerifyURLOptions'

export default class Router {
	constructor(protected server: Server | null) {}

	public get port(): number {
		return this.server?.port ?? Number(Bun.env.PORT)
	}

	public get host(): string {
		return this.server?.hostname ?? Bun.env.HOST ?? 'localhost'
	}

	public get url(): string {
		return `${this.host}:${this.port}`
	}

	public get rootPath(): string {
		return process.cwd()
	}

	public get localesPath(): string {
		return `${this.rootPath}/src/locales`
	}

	public get controllersPath(): string {
		return `${this.rootPath}/src/controllers`
	}

	public get middlewaresPath(): string {
		return `${this.rootPath}/src/middlewares`
	}

	public get routesPath(): string {
		return `${this.rootPath}/src/routes`
	}

	public get servicesPath(): string {
		return `${this.rootPath}/src/services`
	}

	public get configPath(): string {
		return `${this.rootPath}/src/config`
	}

	public get databasePath(): string {
		return `${this.rootPath}/src/database`
	}

	public get modelsPath(): string {
		return `${this.rootPath}/src/models`
	}

	public buildURL({ domain, path, params, query, isSigned, expiresIn }: BuildURLOptions): string {
		const serverDomain = this.server?.url.toString().slice(0, -1)
		const domainString = domain ?? serverDomain ?? ''

		const pathString = path

		const paramsString = params
			? Object.entries(params)
				// eslint-disable-next-line @typescript-eslint/no-unused-vars
				.map(([_, value]) => value)
				.join('/')
			: ''

		const queryString = query
			? Object.entries(query)
				.map(([key, value]: [string, any]) => `${key}=${value}`)
				.join('&')
			: ''

		const generatedUrl = `${domainString}${pathString}${paramsString ? `/${paramsString}` : ''}${queryString ? `?${queryString}` : ''}`

		return isSigned ? this.signURL(generatedUrl, { expiresIn }) : generatedUrl
	}

	public signURL(url: string, options?: SignURLOptions) {
		const secretKey = options?.secretKey ?? env.get('APP_KEY')
		const expiresIn = options?.expiresIn ?? 3600
		const hasher = new Bun.CryptoHasher('sha256')

		const expires = Math.floor(Date.now() / 1000) + expiresIn

		const newURL = url.includes('?') ? `${url}&expires_in=${expires}` : `${url}?expires_in=${expires}`
		const signature = hasher.update(`${newURL}${secretKey}`)
		const signURL = `${newURL}&signature=${signature.digest('hex')}`

		return signURL
	}

	public verifyURL(url: string, options?: VerifyURLOptions) {
		const secretKey = options?.secretKey ?? env.get('APP_KEY')

		const newUrl = new URL(url)
		const signature = newUrl.searchParams.get('signature')
		const expiresIn = newUrl.searchParams.get('expires_in')
		const domain = newUrl.origin
		const pathname = newUrl.pathname

		if (!signature || !expiresIn || Date.now() / 1000 > parseInt(expiresIn)) {
			return false
		}

		const urlToSign = `${domain}${pathname}?expires_in=${expiresIn}`

		const hasher = new Bun.CryptoHasher('sha256')
		const generatedSignature = hasher.update(`${urlToSign}${secretKey}`).digest('hex')

		const isValid = generatedSignature === signature

		return isValid
	}
}
