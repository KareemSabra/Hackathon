import type { LogAction } from '../../../enums/Action'
import type { LogFieldType } from '../../../enums/FieldType'
import type { LogReferenceType } from '../enums/LogReferenceType'

export type UpdateLogParams<T> = {
	userId: string
	referenceId: string
	referenceType: LogReferenceType
	action?: LogAction | null
	field?: string | null
	fieldType?: LogFieldType | null
	oldValue: T | null
	newValue: T | null
}
