import { logFields } from '../schemas/logFields'

import BaseRepository from '@/core/drizzle/BaseRepository'

export default class LogFields extends BaseRepository {
	static table = logFields
}
