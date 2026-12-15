import type { CreateLogParams } from '../types/CreateLogParams'
import type { DeleteLogParams } from '../types/DeleteLogParams'

import { LogAction } from '@/enums/Action'
import LogFields from '@/features/logFields/repositories/LogFields'
import Logs from '@/features/logs/repositories/Logs'
import type { UpdateLogParams } from '@/features/logs/types/UpdateLogParams'

export default class LogService {
	static async logCreate<T>({
		referenceId,
		referenceType,
		userId,
		action = LogAction.Create,
		fieldType,
		newValue,
	}: CreateLogParams<T>) {
		const newValueRecord = await LogFields.create({
			referenceId,
			referenceType,
			field: newValue,
		})

		const log = await Logs.create({
			referenceId,
			referenceType,
			userId,
			action,
			fieldType,
			oldValueId: null,
			newValueId: newValueRecord.id,
		})

		return log
	}

	static async logUpdate<T>({
		referenceId,
		referenceType,
		userId,
		action = LogAction.Update,
		field,
		fieldType,
		oldValue,
		newValue,
	}: UpdateLogParams<T>) {
		const oldValueRecord = await LogFields.create({
			referenceId,
			referenceType,
			field: oldValue,
		})

		const newValueRecord = await LogFields.create({
			referenceId,
			referenceType,
			field: newValue,
		})

		const log = await Logs.create({
			referenceId,
			referenceType,
			userId,
			action,
			field,
			fieldType,
			oldValueId: oldValueRecord.id,
			newValueId: newValueRecord.id,
		})

		return log
	}

	static async logDelete<T>({
		referenceId,
		referenceType,
		userId,
		action = LogAction.Delete,
		field,
		fieldType,
		oldValue,
	}: DeleteLogParams<T>) {
		const oldValueRecord = await LogFields.create({
			referenceId,
			referenceType,
			field: oldValue,
		})

		const log = await Logs.create({
			referenceId,
			referenceType,
			userId,
			action,
			field,
			fieldType,
			oldValueId: oldValueRecord.id,
			newValueId: null,
		})

		return log
	}
}
