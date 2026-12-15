import type { DBQueryConfig } from 'drizzle-orm'

import { departments } from '../schemas/departments'

import BaseRepository from '@/core/drizzle/BaseRepository'

export default class Departments extends BaseRepository {
	static table = departments
	static get basePreload(): DBQueryConfig['with'] {
		return {
			// `head` is the designated head (used to route request approvals); `heads` are all its HODs.
			head: true,
			heads: { with: { user: true } },
		}
	}
}
