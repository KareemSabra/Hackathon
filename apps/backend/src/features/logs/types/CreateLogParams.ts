import type { LogAction } from '../../../enums/Action'
import type { LogFieldType } from '../../../enums/FieldType'
import type { LogReferenceType } from '../enums/LogReferenceType'

export type CreateLogParams<T> = {
	userId: string
	referenceId: string
	referenceType: LogReferenceType
	action?: LogAction | null
	field?: string | null
	fieldType?: LogFieldType | null
	newValue?: T | null
}
