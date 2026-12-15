import { tool } from 'ai'
import { and, count, desc, eq, ilike, isNull, notInArray, or, type SQL } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { z } from 'zod/v4'

import database from '@/core/database'
import { analyticsRanges, type AnalyticsRange } from '@/features/analytics/constants/analyticsRanges'
import AnalyticsService from '@/features/analytics/services/AnalyticsService'
import { departments } from '@/features/departments/schemas/departments'
import { requestComments } from '@/features/requestComments/schemas/requestComments'
import { BusinessImpact } from '@/features/requests/enums/BusinessImpact'
import { RequestModule } from '@/features/requests/enums/RequestModule'
import { RequestStatus, WITH_TECH_TEAM } from '@/features/requests/enums/RequestStatus'
import { RequestType } from '@/features/requests/enums/RequestType'
import RequestsPolicy from '@/features/requests/policies/RequestsPolicy'
import { requests } from '@/features/requests/schemas/requests'
import RequestsService from '@/features/requests/services/RequestsService'
import type { RequestAccess } from '@/features/requests/types/RequestAccess'
import { requestStatusHistory } from '@/features/requestStatusHistory/schemas/requestStatusHistory'
import { SlaStage, slaStageOrder } from '@/features/sla/enums/SlaStage'
import SlaConfigService, { targetKey } from '@/features/sla/services/SlaConfigService'
import SlaQueryService from '@/features/sla/services/SlaQueryService'
import { slaStatusOf } from '@/features/sla/services/slaStatus'
import { users } from '@/features/users/schemas/users'

type Translate = (key: string) => string

const hours = (minutes: number | null | undefined) =>
	minutes === null || minutes === undefined ? null : Math.round((minutes / 60) * 10) / 10

const approvers = alias(users, 'approvers')

/**
 * The data the assistant may read, as AI SDK tools. Every tool is scoped to `access`, with the same rules as the
 * dashboard, so the assistant never sees a request the user could not open themselves.
 */
export default class AssistantToolsService {
	static build(access: RequestAccess, t: Translate) {
		const statusLabel = (status: RequestStatus) => {
			const shown = RequestsPolicy.displayStatus(access, status)

			return { id: shown, label: t(`enums.request_status.${shown}`) }
		}

		return {
			get_analytics_overview: tool({
				description:
					'Dashboard numbers for the requests the user may see in a time window: KPIs (totals, open, completed, ' +
					'declined, critical, completion rate, average time to ship and HOD response), the user\'s own queue, ' +
					'trend over time, pipeline by status, breakdowns by type, business impact, module and department, top ' +
					'requesters, open request aging, defect details, SLA compliance and at-risk/breached counts, recent ' +
					'activity and, for admins, organization user counts. Compare with a longer range to spot trends.',
				inputSchema: z.object({
					range: z
						.enum(Object.keys(analyticsRanges) as [AnalyticsRange, ...AnalyticsRange[]])
						.describe('Time window: 7d, 30d, 90d, 365d or all'),
				}),
				execute: async ({ range }) => {
					const overview = await AnalyticsService.overview(access, range, t)

					// The activity feed is long and mostly repeats what the numbers say
					return { ...overview, recent_activity: overview.recent_activity.slice(0, 10) }
				},
			}),

			search_requests: tool({
				description:
					'Lists requests the user may see, newest first, with their status, business impact, department, ' +
					'requester and current SLA state. Use it to find breached or at-risk requests, critical open items, ' +
					'a person\'s or a module\'s requests, or to look a request up by code or title words.',
				inputSchema: z.object({
					search: z.string().optional().describe('Words from the title, or a request code'),
					status: z
						.enum([WITH_TECH_TEAM, ...Object.values(RequestStatus)] as [string, ...string[]])
						.optional(),
					open_only: z.boolean().optional().describe('Only requests that are not finished yet'),
					sla: z.enum(['on_track', 'at_risk', 'breached']).optional().describe('Current SLA state'),
					type: z.enum(Object.values(RequestType) as [RequestType, ...RequestType[]]).optional(),
					business_impact: z
						.enum(Object.values(BusinessImpact) as [BusinessImpact, ...BusinessImpact[]])
						.optional(),
					module: z.enum(Object.values(RequestModule) as [string, ...string[]]).optional(),
					scope: z
						.enum(['mine', 'team'])
						.optional()
						.describe('mine: requests the user raised; team: requests of the departments they head'),
					expedited: z.boolean().optional(),
					limit: z.number().int().min(1).max(25).default(10),
				}),
				execute: async (input) => {
					const finished = [
						RequestStatus.Released,
						RequestStatus.Closed,
						RequestStatus.HodRejection,
						RequestStatus.DeclinedDeferred,
					]
					const filters: (SQL | undefined)[] = [
						...RequestsService.buildFilters(access, {
							status: input.status as never,
							sla: input.sla,
							type: input.type,
							business_impact: input.business_impact,
							module: input.module,
							scope: input.scope,
						}),
						eq(requests.isDraft, false),
						isNull(requests.deletedAt),
						input.expedited === undefined ? undefined : eq(requests.isExpedited, input.expedited),
						input.open_only ? notInArray(requests.status, finished) : undefined,
						input.search
							? or(ilike(requests.title, `%${input.search}%`), ilike(requests.code, `%${input.search}%`))
							: undefined,
					]
					const where = and(...filters)

					const [rows, [{ total }]] = await Promise.all([
						database
							.select({
								id: requests.id,
								code: requests.code,
								title: requests.title,
								type: requests.type,
								status: requests.status,
								businessImpact: requests.businessImpact,
								module: requests.module,
								isExpedited: requests.isExpedited,
								submittedAt: requests.submittedAt,
								requester: users.fullName,
								department: departments.name,
							})
							.from(requests)
							.leftJoin(users, eq(users.id, requests.requesterId))
							.leftJoin(departments, eq(departments.id, requests.departmentId))
							.where(where)
							.orderBy(desc(requests.submittedAt))
							.limit(input.limit),
						database.select({ total: count() }).from(requests).where(where),
					])

					const now = new Date()
					const items = await Promise.all(
						rows.map(async (row) => {
							const sla = SlaQueryService.summarize(await SlaQueryService.clocksOf(row.id), access, now)

							return {
								code: row.code,
								title: row.title,
								type: row.type,
								status: statusLabel(row.status),
								business_impact: row.businessImpact,
								module: row.module,
								expedited: row.isExpedited,
								department: row.department,
								requester: row.requester,
								submitted_at: row.submittedAt?.toISOString() ?? null,
								sla: sla ? { status: sla.status, stage: sla.stage, due_at: sla.dueAt.toISOString() } : null,
							}
						})
					)

					return { total_matching: total, showing: items.length, items }
				},
			}),

			get_request_details: tool({
				description:
					'Everything about one request by its code (e.g. REQ-0012): the description fields, status history ' +
					'with reasons, comment count and every SLA clock with its target, deadline and outcome.',
				inputSchema: z.object({ code: z.string().describe('The request code') }),
				execute: async ({ code }) => {
					const [row] = await database
						.select({
							request: requests,
							requester: users.fullName,
							department: departments.name,
							approvingHod: approvers.fullName,
						})
						.from(requests)
						.leftJoin(users, eq(users.id, requests.requesterId))
						.leftJoin(departments, eq(departments.id, requests.departmentId))
						.leftJoin(approvers, eq(approvers.id, requests.approvingHodId))
						.where(
							and(
								ilike(requests.code, code.trim()),
								eq(requests.isDraft, false),
								isNull(requests.deletedAt),
								RequestsService.visibilityFilter(access)
							)
						)
						.limit(1)

					if (!row) return { error: `No request ${code} that this user can see.` }

					const request = row.request
					const [history, [{ comments }], clocks] = await Promise.all([
						database
							.select({
								from: requestStatusHistory.fromStatus,
								to: requestStatusHistory.toStatus,
								reason: requestStatusHistory.reason,
								by: users.fullName,
								at: requestStatusHistory.createdAt,
							})
							.from(requestStatusHistory)
							.leftJoin(users, eq(users.id, requestStatusHistory.changedById))
							.where(eq(requestStatusHistory.requestId, request.id))
							.orderBy(requestStatusHistory.createdAt),
						database
							.select({ comments: count() })
							.from(requestComments)
							.where(and(eq(requestComments.requestId, request.id), isNull(requestComments.deletedAt))),
						SlaQueryService.clocksOf(request.id),
					])

					const visibleStages = SlaQueryService.visibleStages(access)
					const now = new Date()

					return {
						code: request.code,
						title: request.title,
						type: request.type,
						status: statusLabel(request.status),
						business_impact: request.businessImpact,
						module: request.module === RequestModule.Other ? request.moduleOther : request.module,
						expedited: request.isExpedited,
						department: row.department,
						requester: row.requester,
						approving_hod: row.approvingHod,
						submitted_at: request.submittedAt?.toISOString() ?? null,
						details: request.details,
						comments,
						status_history: history.map((entry) => ({
							from: entry.from ? statusLabel(entry.from).label : null,
							to: statusLabel(entry.to).label,
							reason: entry.reason,
							by: entry.by,
							at: entry.at.toISOString(),
						})),
						sla_clocks: clocks
							.filter((clock) => visibleStages.includes(clock.stage))
							.map((clock) => ({
								stage: clock.stage,
								attempt: clock.attempt,
								status: slaStatusOf(clock, now),
								target_business_hours: hours(clock.targetMinutes),
								elapsed_business_hours: hours(clock.elapsedMinutes),
								started_at: clock.startedAt.toISOString(),
								due_at: clock.dueAt.toISOString(),
								ended_at: clock.endedAt?.toISOString() ?? null,
							})),
					}
				},
			}),

			get_sla_policy: tool({
				description:
					'The SLA rules: working days and hours, time zone, holidays, the at-risk threshold and the target ' +
					'(in business hours) of each stage for each business impact.',
				inputSchema: z.object({}),
				execute: async () => {
					const { settings, targets, holidays } = await SlaConfigService.load()
					const stages = slaStageOrder.filter((stage) => SlaQueryService.visibleStages(access).includes(stage))

					return {
						time_zone: settings.timeZone,
						work_days_iso: settings.workDays,
						work_hours: `${Math.floor(settings.workStartMinute / 60)}:00-${Math.floor(settings.workEndMinute / 60)}:00`,
						at_risk_after_percent_of_target: settings.atRiskPercent,
						upcoming_holidays: holidays.filter((day) => day >= now().slice(0, 10)).slice(0, 15),
						stages: {
							[SlaStage.HodDecision]: 'Submission to the department head decision',
							[SlaStage.TechReview]: 'Head of Technology review',
							[SlaStage.Assessment]: 'Technology assessment and planning',
							[SlaStage.Delivery]: 'Delivery until released (paused while waiting for the requester UAT)',
						},
						target_business_hours: Object.fromEntries(
							stages.map((stage) => [
								stage,
								Object.fromEntries(
									Object.values(BusinessImpact).map((impact) => [
										impact,
										hours(targets.get(targetKey(stage, impact)) ?? 0),
									])
								),
							])
						),
					}
				},
			}),
		}
	}
}

const now = () => new Date().toISOString()
