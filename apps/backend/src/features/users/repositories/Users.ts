import type { DBQueryConfig } from 'drizzle-orm'

import { users } from '../schemas/users'

import BaseRepository from '@/core/drizzle/BaseRepository'

export default class Users extends BaseRepository {
	static table = users
	static get basePreload(): DBQueryConfig['with'] {
		return {
			role: true,
			department: true,
			attachments: true,
			headOfDepartments: true,
		}
	}
}
