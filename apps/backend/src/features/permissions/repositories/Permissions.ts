import { permissions } from '../schemas/permissions'

import BaseRepository from '@/core/drizzle/BaseRepository'

export default class Permissions extends BaseRepository {
	static table = permissions
}
