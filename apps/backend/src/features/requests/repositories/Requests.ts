import type { DBQueryConfig } from 'drizzle-orm'

import { requests } from '../schemas/requests'

import BaseRepository from '@/core/drizzle/BaseRepository'

export default class Requests extends BaseRepository {
	static table = requests
	static get basePreload(): DBQueryConfig['with'] {
		return {
			requester: { with: { department: true } },
			approvingHod: true,
			department: true,
			attachments: true,
		}
	}
}
