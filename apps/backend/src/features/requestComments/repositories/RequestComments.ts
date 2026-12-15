import type { DBQueryConfig } from 'drizzle-orm'

import { requestComments } from '../schemas/requestComments'

import BaseRepository from '@/core/drizzle/BaseRepository'

export default class RequestComments extends BaseRepository {
	static table = requestComments
	static get basePreload(): DBQueryConfig['with'] {
		return {
			author: { with: { department: true } },
		}
	}
}
