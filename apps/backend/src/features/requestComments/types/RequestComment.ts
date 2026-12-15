import type { PlainRequestComment } from './PlainRequestComment'

import type { PlainRequest } from '@/features/requests/types/PlainRequest'
import type { User } from '@/features/users/types/User'

export type RequestComment = PlainRequestComment & {
	author?: User | null
	/** The commented request; set by the controller so the serializer can work out edit/delete rights. */
	request?: PlainRequest
}
