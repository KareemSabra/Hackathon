import CacheXS from 'cachexs'
import type { CacheXSConfig } from 'cachexs/build/types/CacheXSConfig'

export default class Cache extends CacheXS {
	constructor(configuration: CacheXSConfig) {
		super(configuration)
	}
}
