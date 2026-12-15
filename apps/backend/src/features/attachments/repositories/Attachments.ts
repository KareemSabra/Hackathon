import { attachments } from '../schemas/attachments'

import BaseRepository from '@/core/drizzle/BaseRepository'

export default class Attachments extends BaseRepository {
	static table = attachments
}
