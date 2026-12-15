import type { DBQueryConfig } from 'drizzle-orm'

import { departments } from '../schemas/departments'

import BaseRepository from '@/core/drizzle/BaseRepository'

export default class Departments extends BaseRepository {
	static table = departments
	static get basePreload(): DBQueryConfig['with'] {
		return {
			heads: { with: { user: true } },
		}
	}
}
