import I18XS from 'i18xs'
import type { Config } from 'i18xs/build/types/Config'

export type I18n = typeof I18XS

export default class I18N extends I18XS {
	constructor(configuration: Config) {
		super(configuration)
	}
}
