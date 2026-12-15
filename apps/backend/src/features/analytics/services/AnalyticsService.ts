import { type AnyColumn, and, count, desc, eq, gte, inArray, isNotNull, isNull, lt, notInArray, or, sql } from 'drizzle-orm'

import { type AnalyticsBucket, type AnalyticsRange, analyticsRanges } from '../constants/analyticsRanges'

import database from '@/core/database'
import { departments } from '@/features/departments/schemas/departments'
import { requestComments } from '@/features/requestComments/schemas/requestComments'
import { BusinessImpact } from '@/features/requests/enums/BusinessImpact'
import { RequestModule } from '@/features/requests/enums/RequestModule'
import { RequestStatus } from '@/features/requests/enums/RequestStatus'
import { RequestType } from '@/features/requests/enums/RequestType'
import RequestsPolicy from '@/features/requests/policies/RequestsPolicy'
import { requests } from '@/features/requests/schemas/requests'
import RequestsService from '@/features/requests/services/RequestsService'
import type { RequestAccess } from '@/features/requests/types/RequestAccess'
import { requestStatusHistory } from '@/features/requestStatusHistory/schemas/requestStatusHistory'
import SlaAnalyticsService from '@/features/sla/services/SlaAnalyticsService'
import { users } from '@/features/users/schemas/users'

type Translate = (key: string) => string

const DAY = 24 * 60 * 60 * 1000

/** Finished successfully. */
const completedStatuses = [RequestStatus.Released, RequestStatus.Closed]
/** Turned down by the HOD or by the technology team. */
const declinedStatuses = [RequestStatus.HodRejection, RequestStatus.DeclinedDeferred]
/** Nothing left to do for these. */
const finishedStatuses = [...completedStatuses, ...declinedStatuses]

const num = (value: unknown): number => (value === null || value === undefined ? 0 : Number(value))

/** Rounds to one decimal, keeps `null` for "no data". */
const average = (value: unknown, divisor: number): number | null =>
	value === null || value === undefined ? null : Math.round((Number(value) / divisor) * 10) / 10

export default class AnalyticsService {
	// ----------------------------------------------------------------------------------------------------
	// MARK: Time buckets
	// ----------------------------------------------------------------------------------------------------
	private static bucketStart(date: Date, bucket: AnalyticsBucket): Date {
		const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))

		if (bucket === 'week') {
			// Postgres weeks start on Monday
			start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7))
		} else if (bucket === 'month') {
			start.setUTCDate(1)
		}

		return start
	}

	private static nextBucket(date: Date, bucket: AnalyticsBucket): Date {
		const next = new Date(date)

		if (bucket === 'day') next.setUTCDate(next.getUTCDate() + 1)
		else if (bucket === 'week') next.setUTCDate(next.getUTCDate() + 7)
		else next.setUTCMonth(next.getUTCMonth() + 1)

		return next
	}

	/** Every bucket key between two dates, so charts have no holes where nothing happened. */
	private static bucketKeys(from: Date, to: Date, bucket: AnalyticsBucket): string[] {
		const keys: string[] = []

		for (let cursor = this.bucketStart(from, bucket); cursor <= to; cursor = this.nextBucket(cursor, bucket)) {
			keys.push(cursor.toISOString().slice(0, 10))
		}

		return keys
	}

	/** `to_char(date_trunc(...))` of a column in UTC. The bucket is a trusted constant, never user input. */
	private static bucketExpression(column: AnyColumn, bucket: AnalyticsBucket) {
		return sql<string>`to_char(date_trunc(${sql.raw(`'${bucket}'`)}, ${column} at time zone 'UTC'), 'YYYY-MM-DD')`
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: SLA overview (the response times block alone, for the SLA page)
	// ----------------------------------------------------------------------------------------------------
	static async slaOverview(access: RequestAccess, range: AnalyticsRange, t: Translate) {
		const { days, bucket } = analyticsRanges[range]
		const since = days ? new Date(Date.now() - days * DAY) : null

		const overview = await SlaAnalyticsService.overview(
			access,
			RequestsService.visibilityFilter(access),
			since,
			(column) => this.bucketExpression(column, bucket),
			t
		)

		return overview.sla
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Overview
	// ----------------------------------------------------------------------------------------------------
	static async overview(access: RequestAccess, range: AnalyticsRange, t: Translate) {
		const { days, bucket } = analyticsRanges[range]
		const now = new Date()
		const since = days ? new Date(now.getTime() - days * DAY) : null
		const previousSince = days && since ? new Date(since.getTime() - days * DAY) : null
		const me = access.user.id

		// Everything the user is allowed to see, ignoring the time window
		const visible = and(
			isNull(requests.deletedAt),
			eq(requests.isDraft, false),
			RequestsService.visibilityFilter(access)
		)
		// ...and inside the selected window
		const inRange = since ? and(visible, gte(requests.submittedAt, since)) : visible

		const bucketOfSubmission = this.bucketExpression(requests.submittedAt, bucket)
		const bucketOfHistory = this.bucketExpression(requestStatusHistory.createdAt, bucket)

		const firstCompletion = database
			.select({
				requestId: requestStatusHistory.requestId,
				doneAt: sql<Date>`min(${requestStatusHistory.createdAt})`.as('done_at'),
			})
			.from(requestStatusHistory)
			.where(inArray(requestStatusHistory.toStatus, completedStatuses))
			.groupBy(requestStatusHistory.requestId)
			.as('first_completion')

		const firstDecision = database
			.select({
				requestId: requestStatusHistory.requestId,
				decidedAt: sql<Date>`min(${requestStatusHistory.createdAt})`.as('decided_at'),
			})
			.from(requestStatusHistory)
			.where(eq(requestStatusHistory.fromStatus, RequestStatus.PendingHodApproval))
			.groupBy(requestStatusHistory.requestId)
			.as('first_decision')

		const detail = (key: string) => sql<string | null>`${requests.details}->>${sql.raw(`'${key}'`)}`

		const detailBreakdown = (key: string) =>
			database
				.select({ id: detail(key), total: count() })
				.from(requests)
				.where(and(inRange, eq(requests.type, RequestType.Defect), sql`${detail(key)} is not null`))
				.groupBy(sql`1`)
				.orderBy(desc(count()))

		const [
			kpiRows,
			previousRows,
			statusRows,
			typeRows,
			impactRows,
			moduleRows,
			departmentRows,
			requesterRows,
			submissionTrendRows,
			completionTrendRows,
			resolutionRows,
			approvalRows,
			agingRows,
			frequencyRows,
			scopeRows,
			workaroundRows,
			browserRows,
			commentRows,
			activityRows,
			queueRows,
			draftRows,
			organizationRows,
			organizationDepartmentRows,
		] = await Promise.all([
			// Headline numbers
			database
				.select({
					total: count(),
					open: sql<number>`count(*) filter (where ${notInArray(requests.status, finishedStatuses)})`,
					completed: sql<number>`count(*) filter (where ${inArray(requests.status, completedStatuses)})`,
					declined: sql<number>`count(*) filter (where ${inArray(requests.status, declinedStatuses)})`,
					expedited: sql<number>`count(*) filter (where ${eq(requests.isExpedited, true)})`,
					critical: sql<number>`count(*) filter (where ${eq(requests.businessImpact, BusinessImpact.Critical)} and ${notInArray(requests.status, finishedStatuses)})`,
				})
				.from(requests)
				.where(inRange),

			// The same window right before, to show growth
			previousSince && since
				? database
						.select({ total: count() })
						.from(requests)
						.where(and(visible, gte(requests.submittedAt, previousSince), lt(requests.submittedAt, since)))
				: Promise.resolve([{ total: 0 }]),

			database
				.select({ id: requests.status, total: count() })
				.from(requests)
				.where(inRange)
				.groupBy(requests.status),

			database.select({ id: requests.type, total: count() }).from(requests).where(inRange).groupBy(requests.type),

			database
				.select({ id: requests.businessImpact, total: count() })
				.from(requests)
				.where(inRange)
				.groupBy(requests.businessImpact),

			database
				.select({ id: requests.module, type: requests.type, total: count() })
				.from(requests)
				.where(and(inRange, isNotNull(requests.module)))
				.groupBy(requests.module, requests.type),

			database
				.select({
					id: departments.id,
					name: departments.name,
					total: count(),
					completed: sql<number>`count(*) filter (where ${inArray(requests.status, completedStatuses)})`,
				})
				.from(requests)
				.innerJoin(departments, eq(departments.id, requests.departmentId))
				.where(inRange)
				.groupBy(departments.id, departments.name)
				.orderBy(desc(count()))
				.limit(8),

			database
				.select({ id: users.id, name: users.fullName, total: count() })
				.from(requests)
				.innerJoin(users, eq(users.id, requests.requesterId))
				.where(inRange)
				.groupBy(users.id, users.fullName)
				.orderBy(desc(count()), users.fullName)
				.limit(5),

			// Trend: submissions per bucket and type
			database
				.select({ bucket: bucketOfSubmission, type: requests.type, total: count() })
				.from(requests)
				.where(inRange)
				.groupBy(sql`1`, requests.type),

			// Trend: requests that reached a finished state per bucket
			database
				.select({
					bucket: bucketOfHistory,
					total: sql<number>`count(distinct ${requestStatusHistory.requestId})`,
				})
				.from(requestStatusHistory)
				.innerJoin(requests, eq(requests.id, requestStatusHistory.requestId))
				.where(
					and(
						visible,
						inArray(requestStatusHistory.toStatus, completedStatuses),
						since ? gte(requestStatusHistory.createdAt, since) : undefined
					)
				)
				.groupBy(sql`1`),

			// Average days from submission to released / closed
			database
				.select({ seconds: sql<number | null>`avg(extract(epoch from (${firstCompletion.doneAt} - ${requests.submittedAt})))` })
				.from(requests)
				.innerJoin(firstCompletion, eq(firstCompletion.requestId, requests.id))
				.where(inRange),

			// Average hours the HOD takes to take the first decision
			database
				.select({ seconds: sql<number | null>`avg(extract(epoch from (${firstDecision.decidedAt} - ${requests.submittedAt})))` })
				.from(requests)
				.innerJoin(firstDecision, eq(firstDecision.requestId, requests.id))
				.where(inRange),

			// How long the currently open requests have been waiting (not tied to the window)
			database
				.select({
					week: sql<number>`count(*) filter (where ${requests.submittedAt} >= now() - interval '7 days')`,
					twoWeeks: sql<number>`count(*) filter (where ${requests.submittedAt} < now() - interval '7 days' and ${requests.submittedAt} >= now() - interval '14 days')`,
					month: sql<number>`count(*) filter (where ${requests.submittedAt} < now() - interval '14 days' and ${requests.submittedAt} >= now() - interval '30 days')`,
					older: sql<number>`count(*) filter (where ${requests.submittedAt} < now() - interval '30 days')`,
				})
				.from(requests)
				.where(and(visible, notInArray(requests.status, finishedStatuses))),

			detailBreakdown('issueFrequency'),
			detailBreakdown('affectedScope'),
			detailBreakdown('hasWorkaround'),
			detailBreakdown('deviceBrowser').limit(6),

			database
				.select({ total: count() })
				.from(requestComments)
				.innerJoin(requests, eq(requests.id, requestComments.requestId))
				.where(
					and(
						visible,
						isNull(requestComments.deletedAt),
						since ? gte(requestComments.createdAt, since) : undefined
					)
				),

			// Latest movement on the visible requests
			database
				.select({
					id: requestStatusHistory.id,
					requestId: requests.id,
					code: requests.code,
					title: requests.title,
					from: requestStatusHistory.fromStatus,
					to: requestStatusHistory.toStatus,
					at: requestStatusHistory.createdAt,
					by: users.fullName,
				})
				.from(requestStatusHistory)
				.innerJoin(requests, eq(requests.id, requestStatusHistory.requestId))
				.innerJoin(users, eq(users.id, requestStatusHistory.changedById))
				.where(and(visible, isNull(requestStatusHistory.deletedAt)))
				.orderBy(desc(requestStatusHistory.createdAt))
				.limit(8),

			// The signed-in user's own queue
			database
				.select({
					awaitingMyApproval: sql<number>`count(*) filter (where ${and(
						eq(requests.status, RequestStatus.PendingHodApproval),
						or(
							eq(requests.approvingHodId, me),
							access.headedDepartmentIds.length > 0
								? inArray(requests.departmentId, access.headedDepartmentIds)
								: undefined
						)
					)})`,
					myOpen: sql<number>`count(*) filter (where ${and(eq(requests.requesterId, me), notInArray(requests.status, finishedStatuses))})`,
					myTotal: sql<number>`count(*) filter (where ${eq(requests.requesterId, me)})`,
					awaitingMyUat: sql<number>`count(*) filter (where ${and(eq(requests.requesterId, me), eq(requests.status, RequestStatus.PendingUat))})`,
				})
				.from(requests)
				.where(visible),

			database
				.select({ total: count() })
				.from(requests)
				.where(and(isNull(requests.deletedAt), eq(requests.isDraft, true), eq(requests.requesterId, me))),

			// Organization numbers, only for roles with full access
			access.isFullAccess
				? database
						.select({
							total: count(),
							active: sql<number>`count(*) filter (where ${eq(users.isActive, true)})`,
							verified: sql<number>`count(*) filter (where ${isNotNull(users.verifiedAt)})`,
							joined: since
								? sql<number>`count(*) filter (where ${gte(users.createdAt, since)})`
								: sql<number>`count(*)`,
						})
						.from(users)
						.where(isNull(users.deletedAt))
				: Promise.resolve(null),

			access.isFullAccess
				? database
						.select({ id: departments.id, name: departments.name, total: count(users.id) })
						.from(departments)
						.leftJoin(users, and(eq(users.departmentId, departments.id), isNull(users.deletedAt)))
						.where(isNull(departments.deletedAt))
						.groupBy(departments.id, departments.name)
						.orderBy(desc(count(users.id)), departments.name)
				: Promise.resolve(null),
		])

		// Response times (SLA), scoped like everything else
		const slaOverview = await SlaAnalyticsService.overview(
			access,
			RequestsService.visibilityFilter(access),
			since,
			(column) => this.bucketExpression(column, bucket),
			t
		)

		// ------------------------------------------------------------------------------------------------
		// Shape the response
		// ------------------------------------------------------------------------------------------------
		const kpi = kpiRows[0]
		const total = num(kpi?.total)
		const previousTotal = num(previousRows[0]?.total)
		const completed = num(kpi?.completed)

		const queue = queueRows[0]
		const aging = agingRows[0]

		const countOf = (rows: { id: string | null; total: number }[]) =>
			new Map(rows.filter((row) => row.id !== null).map((row) => [row.id as string, num(row.total)]))

		const labelled = (rows: { id: string | null; total: number }[], group: string) =>
			rows
				.filter((row): row is { id: string; total: number } => row.id !== null)
				.map((row) => ({ id: row.id, label: t(`enums.${group}.${row.id}`), total: num(row.total) }))

		const statusCounts = countOf(statusRows)
		const typeCounts = countOf(typeRows)
		const impactCounts = countOf(impactRows)

		// Trend, one point per bucket
		const submissions = new Map<string, { defect: number; feature: number }>()
		for (const row of submissionTrendRows) {
			const entry = submissions.get(row.bucket) ?? { defect: 0, feature: 0 }
			entry[row.type === RequestType.Defect ? 'defect' : 'feature'] += num(row.total)
			submissions.set(row.bucket, entry)
		}
		const completions = new Map(completionTrendRows.map((row) => [row.bucket, num(row.total)]))

		const dataKeys = [...submissions.keys(), ...completions.keys()].sort()
		const trendFrom = since ?? (dataKeys[0] ? new Date(`${dataKeys[0]}T00:00:00Z`) : now)
		const trend = this.bucketKeys(trendFrom, now, bucket).map((date) => {
			const entry = submissions.get(date) ?? { defect: 0, feature: 0 }

			return {
				date,
				defects: entry.defect,
				features: entry.feature,
				submitted: entry.defect + entry.feature,
				completed: completions.get(date) ?? 0,
			}
		})

		// Modules, split by type
		const modules = new Map<string, { defects: number; features: number }>()
		for (const row of moduleRows) {
			if (!row.id) continue
			const entry = modules.get(row.id) ?? { defects: 0, features: 0 }
			entry[row.type === RequestType.Defect ? 'defects' : 'features'] += num(row.total)
			modules.set(row.id, entry)
		}

		const organization = organizationRows?.[0]

		return {
			range,
			bucket,
			generated_at: now.toISOString(),
			scope: access.isFullAccess ? 'all' : (access.headedDepartmentIds.length > 0 ? 'team' : 'mine'),
			kpis: {
				total,
				previous_total: previousTotal,
				open: num(kpi?.open),
				completed,
				declined: num(kpi?.declined),
				expedited: num(kpi?.expedited),
				critical_open: num(kpi?.critical),
				completion_rate: total > 0 ? Math.round((completed / total) * 100) : 0,
				avg_resolution_days: average(resolutionRows[0]?.seconds, 86_400),
				avg_approval_hours: average(approvalRows[0]?.seconds, 3600),
				comments: num(commentRows[0]?.total),
			},
			my_queue: {
				awaiting_my_approval: num(queue?.awaitingMyApproval),
				my_open: num(queue?.myOpen),
				my_total: num(queue?.myTotal),
				awaiting_my_uat: num(queue?.awaitingMyUat),
				sla_at_risk: slaOverview.queue.at_risk,
				sla_breached: slaOverview.queue.breached,
				drafts: num(draftRows[0]?.total),
			},
			sla: slaOverview.sla,
			trend,
			by_status: RequestsPolicy.boardColumns(access).map((column) => ({
				id: column.id,
				label: t(`enums.request_status.${column.id}`),
				total: column.statuses.reduce((sum, status) => sum + (statusCounts.get(status) ?? 0), 0),
			})),
			by_type: Object.values(RequestType).map((id) => ({
				id,
				label: t(`enums.request_type.${id}`),
				total: typeCounts.get(id) ?? 0,
			})),
			by_impact: Object.values(BusinessImpact).map((id) => ({
				id,
				label: t(`enums.business_impact.${id}`),
				total: impactCounts.get(id) ?? 0,
			})),
			by_module: Object.values(RequestModule)
				.map((id) => {
					const entry = modules.get(id) ?? { defects: 0, features: 0 }

					return {
						id,
						label: t(`enums.request_module.${id}`),
						defects: entry.defects,
						features: entry.features,
						total: entry.defects + entry.features,
					}
				})
				.filter((row) => row.total > 0)
				.sort((a, b) => b.total - a.total),
			by_department: departmentRows.map((row) => ({
				id: row.id,
				name: row.name,
				total: num(row.total),
				completed: num(row.completed),
			})),
			top_requesters: requesterRows.map((row) => ({ id: row.id, name: row.name, total: num(row.total) })),
			aging: [
				{ id: 'week', total: num(aging?.week) },
				{ id: 'two_weeks', total: num(aging?.twoWeeks) },
				{ id: 'month', total: num(aging?.month) },
				{ id: 'older', total: num(aging?.older) },
			],
			defects: {
				frequency: labelled(frequencyRows, 'issue_frequency'),
				scope: labelled(scopeRows, 'affected_scope'),
				workaround: labelled(workaroundRows, 'workaround_answer'),
				browser: labelled(browserRows, 'device_browser'),
			},
			recent_activity: activityRows.map((row) => ({
				id: row.id,
				request_id: row.requestId,
				code: row.code,
				title: row.title,
				from_status: row.from ? { id: row.from, label: t(`enums.request_status.${row.from}`) } : null,
				to_status: { id: row.to, label: t(`enums.request_status.${row.to}`) },
				changed_by: row.by,
				at: row.at.toISOString(),
			})),
			organization:
				organization && organizationDepartmentRows
					? {
							users_total: num(organization.total),
							users_active: num(organization.active),
							users_verified: num(organization.verified),
							users_joined: num(organization.joined),
							departments_total: organizationDepartmentRows.length,
							users_by_department: organizationDepartmentRows.map((row) => ({
								id: row.id,
								name: row.name,
								total: num(row.total),
							})),
						}
					: null,
		}
	}
}
