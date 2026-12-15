import type { PlainRequest } from './PlainRequest'

import type { Attachment } from '@/features/attachments/types/Attachment'
import type { Department } from '@/features/departments/types/Department'
import type { RequestComment } from '@/features/requestComments/types/RequestComment'
import type { RequestStatusHistory } from '@/features/requestStatusHistory/types/RequestStatusHistory'
import type { User } from '@/features/users/types/User'

export type Request = PlainRequest & {
	requester?: User | null
	approvingHod?: User | null
	department?: Department | null
	attachments?: Attachment[]
	comments?: RequestComment[]
	statusHistory?: RequestStatusHistory[]
}
