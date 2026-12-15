import type { PlainUser } from './PlainUser'

import type { Attachment } from '@/features/attachments/types/Attachment'
import type { Role } from '@/features/roles/types/Role'

export type User = PlainUser & {
	role?: Role
	attachments?: Attachment[]
}
