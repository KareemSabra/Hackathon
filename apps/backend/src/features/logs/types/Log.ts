import type { PlainLog } from './PlainLog'

import type { LogField } from '@/features/logFields/types/LogField'
import type { User } from '@/features/users/types/User'

export type Log = PlainLog & {
	user?: User
	oldValue?: LogField
	newValue?: LogField
}
