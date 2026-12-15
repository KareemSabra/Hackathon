import type { DBQueryConfig } from 'drizzle-orm'

import { requestStatusHistory } from '../schemas/requestStatusHistory'

import BaseRepository from '@/core/drizzle/BaseRepository'

export default class RequestStatusHistories extends BaseRepository {
	static table = requestStatusHistory
	static get basePreload(): DBQueryConfig['with'] {
		return {
			changedBy: true,
		}
	}
}
