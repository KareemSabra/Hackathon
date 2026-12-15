import type { SignaleOptions } from 'signale'
import { Signale } from 'signale'

export default class Logger extends Signale {
	constructor(options: SignaleOptions) {
		super(options)
	}
}

export const logger: Logger = new Logger({ logLevel: process.env.LOGGER_LEVEL })
