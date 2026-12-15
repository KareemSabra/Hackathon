import type { DBQueryConfig } from 'drizzle-orm'

import { logs } from '../schemas/logs'

import BaseRepository from '@/core/drizzle/BaseRepository'
import Users from '@/features/users/repositories/Users'

export default class Logs extends BaseRepository {
	static table = logs

	static get basePreload(): DBQueryConfig['with'] {
		return {
			user: {
				with: {
					...Users.basePreload,
				},
			},
			oldValue: true,
			newValue: true,
		}
	}
}
