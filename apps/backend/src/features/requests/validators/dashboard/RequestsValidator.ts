import { camelCase } from 'change-case'
import { z } from 'zod/v4'

import { requestConfig } from '../../constants/requestConfig'
import { AffectedDepartment } from '../../enums/AffectedDepartment'
import { AffectedScope } from '../../enums/AffectedScope'
import { BusinessImpact } from '../../enums/BusinessImpact'
import { DeviceBrowser } from '../../enums/DeviceBrowser'
import { IssueFrequency } from '../../enums/IssueFrequency'
import { RequestModule } from '../../enums/RequestModule'
import { RequestStatus, techStatuses, WITH_TECH_TEAM } from '../../enums/RequestStatus'
import { RequestType } from '../../enums/RequestType'
import { WorkaroundAnswer } from '../../enums/WorkaroundAnswer'
import { requestColumns } from '../../schemas/requests'
import type { PlainRequest } from '../../types/PlainRequest'

import { OrderBy } from '@/core/database/enums/OrderBy'
import Utilities from '@/core/utilities'
import { distinct } from '@/core/validator/rules'
import type { ValidatorContext } from '@/core/validator/types/ValidatorContext'

const scopes = ['mine', 'team'] as const
const slaFilters = ['on_track', 'at_risk', 'breached'] as const

export default class RequestsValidator {
	constructor(protected context: ValidatorContext) {}

	private t(key: string, params?: Record<string, unknown>) {
		return this.context.i18n.t(`requests.Validation.${key}`, params)
	}

	private filters() {
		return {
			search: z.string().min(1).max(255).optional(),
			type: z.enum(RequestType).optional(),
			module: z.enum(RequestModule).optional(),
			business_impact: z.enum(BusinessImpact).optional(),
			scope: z.enum(scopes).optional(),
			sla: z.enum(slaFilters).optional(),
		}
	}

	list() {
		return z.object({
			sort_by: z
				.string()
				.toLowerCase()
				.transform((value) => camelCase(value) as keyof PlainRequest)
				.refine((value) => requestColumns.includes(value))
				.optional(),
			order_by: z.enum(OrderBy).optional(),
			page: z.preprocess((val) => Number(val), z.number().int().positive()).optional(),
			per_page: z.preprocess((val) => Number(val), z.number().int().positive().max(100)).optional(),
			status: z.enum([...Object.values(RequestStatus), WITH_TECH_TEAM]).optional(),
			is_draft: z.preprocess((val) => Utilities.boolean(val), z.boolean()).optional(),
			...this.filters(),
		})
	}

	board() {
		return z.object({
			per_column: z.preprocess((val) => Number(val), z.number().int().positive().max(50)).optional(),
			...this.filters(),
		})
	}

	show() {
		return z.object({ id: z.uuidv7() })
	}

	/** Approving may carry an optional note, rejecting or declining needs a reason. */
	private decision(negative: 'reject' | 'decline') {
		const reason = z.string().trim().max(2000)

		return z.discriminatedUnion('decision', [
			z.object({ decision: z.literal('approve'), reason: reason.nullish() }),
			z.object({
				decision: z.literal(negative),
				reason: z
					.string({ error: this.t('Reason_Required') })
					.trim()
					.min(1, { error: this.t('Reason_Required') })
					.max(2000),
			}),
		])
	}

	/** Moving a request between the technology statuses, closing it or declining it. */
	move() {
		return z.object({
			status: z.enum([...techStatuses, RequestStatus.Closed, RequestStatus.DeclinedDeferred]),
			reason: z.string().trim().max(2000).nullish(),
		})
	}

	hodDecision() {
		return this.decision('reject')
	}

	techDecision() {
		return this.decision('decline')
	}

	/** The body decides the strictness: drafts are saved with relaxed validation, submissions are strict. */
	create() {
		return this.context.body?.save_as_draft === true ? this.draftSchema() : this.submitSchema()
	}

	update() {
		return this.create()
	}

	// --------------------------------------------------------------------------------------------
	// MARK: Field builders
	// --------------------------------------------------------------------------------------------
	private fields(strict: boolean) {
		const required = this.t('Required')

		const text = (max: number) =>
			strict
				? z.string({ error: required }).trim().min(1, { error: required }).max(max)
				: z.string().trim().max(max).nullish()
		const optionalText = (max: number) => z.string().trim().max(max).nullish()
		const choice = <T extends Record<string, string>>(values: T) =>
			strict ? z.enum(values, { error: required }) : z.enum(values).nullish()
		const ids = () =>
			z
				.array(z.uuidv7())
				.max(requestConfig.maxFilesPerField, { error: this.t('Files_Max_Error') })
				.check(distinct({ message: this.context.i18n.t('validation.array.distinct') }))

		const common = {
			module: choice(RequestModule),
			module_other: optionalText(100),
			title: strict
				? z
						.string({ error: required })
						.trim()
						.min(8, { error: this.t('Title_Length_Error') })
						.max(120, { error: this.t('Title_Length_Error') })
				: z.string().trim().max(120).nullish(),
			business_impact: choice(BusinessImpact),
			related_record_id: optionalText(100),
		}

		const defect = {
			affected_screen: text(255),
			steps_to_reproduce: text(5000),
			actual_result: text(5000),
			expected_result: text(5000),
			issue_frequency: choice(IssueFrequency),
			affected_scope: choice(AffectedScope),
			has_workaround: z.enum(WorkaroundAnswer).nullish(),
			workaround_description: optionalText(2000),
			device_browser: choice(DeviceBrowser),
			additional_notes: optionalText(5000),
			evidence_ids: strict ? ids().min(1, { error: this.t('Evidence_Required') }) : ids().optional(),
		}

		const feature = {
			current_process: text(5000),
			requested_functionality: text(5000),
			expected_outcome: text(5000),
			affected_departments: strict
				? z
						.array(z.enum(AffectedDepartment), { error: required })
						.min(1, { error: this.t('Affected_Departments_Required') })
						.check(distinct({ message: this.context.i18n.t('validation.array.distinct') }))
				: z.array(z.enum(AffectedDepartment)).nullish(),
			preferred_delivery_date: z.iso.date().nullish(),
			deadline_reason: optionalText(2000),
			additional_details: optionalText(5000),
			supporting_ids: ids().optional(),
		}

		return { common, defect, feature }
	}

	private submitSchema() {
		const { common, defect, feature } = this.fields(true)

		const requireModuleOther = (
			data: { module?: RequestModule | null; module_other?: string | null },
			ctx: z.RefinementCtx
		) => {
			if (data.module === RequestModule.Other && !data.module_other?.trim()) {
				ctx.addIssue({ code: 'custom', path: ['module_other'], message: this.t('Module_Other_Required') })
			}
		}

		return z.discriminatedUnion('type', [
			z
				.object({
					type: z.literal(RequestType.Defect),
					save_as_draft: z.literal(false).optional(),
					...common,
					...defect,
				})
				.superRefine(requireModuleOther),
			z
				.object({
					type: z.literal(RequestType.Feature),
					save_as_draft: z.literal(false).optional(),
					...common,
					...feature,
				})
				.superRefine(requireModuleOther),
		])
	}

	private draftSchema() {
		const { common, defect, feature } = this.fields(false)

		return z.object({
			type: z.enum(RequestType, { error: this.t('Required') }),
			save_as_draft: z.literal(true),
			...common,
			...defect,
			...feature,
		})
	}
}
