import type { DBQueryConfig } from 'drizzle-orm'

import { departmentHeads } from '../schemas/departmentHeads'

import BaseRepository from '@/core/drizzle/BaseRepository'

export default class DepartmentHeads extends BaseRepository {
	static table = departmentHeads
	static get basePreload(): DBQueryConfig['with'] {
		return {}
	}
}
