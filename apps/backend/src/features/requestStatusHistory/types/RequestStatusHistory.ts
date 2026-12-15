import type { PlainRequestStatusHistory } from './PlainRequestStatusHistory'

import type { User } from '@/features/users/types/User'

export type RequestStatusHistory = PlainRequestStatusHistory & {
	changedBy?: User | null
}
