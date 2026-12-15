import type { DBQueryConfig } from 'drizzle-orm'

import { roles } from '../schemas/roles'

import BaseRepository from '@/core/drizzle/BaseRepository'

export default class Roles extends BaseRepository {
	static table = roles
	static get basePreload(): DBQueryConfig['with'] {
		return {
			rolePermissions: {
				with: {
					permission: true,
				},
			},
		}
	}
}
