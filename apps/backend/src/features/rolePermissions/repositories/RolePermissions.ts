import { rolePermissions } from '../schemas/rolePermissions'

import BaseRepository from '@/core/drizzle/BaseRepository'

export default class RolePermissions extends BaseRepository {
	static table = rolePermissions
}
