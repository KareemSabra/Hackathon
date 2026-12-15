import { z } from 'zod/v4'

import type { ValidatorContext } from '@/core/validator/types/ValidatorContext'

/** Longest conversation sent back to the model, so one chat cannot grow without bound. */
export const maxAssistantMessages = 40

export default class AssistantValidator {
	constructor(protected context: ValidatorContext) {}

	chat() {
		return z.object({
			// UI messages from the AI SDK; their shape is checked by `validateUIMessages` in the controller
			messages: z.array(z.record(z.string(), z.unknown())).min(1).max(maxAssistantMessages),
		})
	}
}
