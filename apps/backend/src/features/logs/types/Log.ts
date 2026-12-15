import type { PlainLog } from './PlainLog'

import type { LogField } from '@/features/logFields/types/LogField'
import type { User } from '@/features/users/types/User'

/** Current name of the changed record, resolved when listing / showing logs. */
export type LogRecord = {
	label: string | null
	/** The request to open: the request itself, or the request a comment belongs to. */
	requestId: string | null
}

export type Log = PlainLog & {
	user?: User
	oldValue?: LogField
	newValue?: LogField
	record?: LogRecord
}
