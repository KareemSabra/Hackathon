import { z } from 'zod/v4'

import { RequestCommentKind } from '../../enums/RequestCommentKind'

import type { ValidatorContext } from '@/core/validator/types/ValidatorContext'

export default class RequestCommentsValidator {
	constructor(protected context: ValidatorContext) {}

	private body() {
		const message = this.context.i18n.t('requests.Validation.Comment_Body_Required')

		return z.string({ error: message }).trim().min(1, { error: message }).max(5000)
	}

	list() {
		return z.object({
			page: z.preprocess((val) => Number(val), z.number().int().positive()).optional(),
			per_page: z.preprocess((val) => Number(val), z.number().int().positive().max(100)).optional(),
			kind: z.enum(RequestCommentKind).optional(),
		})
	}

	show() {
		return z.object({ id: z.uuidv7(), commentId: z.uuidv7() })
	}

	create() {
		return z.object({
			kind: z.enum(RequestCommentKind).default(RequestCommentKind.Comment),
			body: this.body(),
		})
	}

	update() {
		return z.object({ body: this.body() })
	}
}
