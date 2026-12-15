import { and, desc, eq, gte, inArray, isNull, ne, or, type SQL, sql } from 'drizzle-orm'

import { SlaClockOutcome } from '../enums/SlaClockOutcome'
import { SlaStage, slaStageOrder } from '../enums/SlaStage'
import { requestSlaClocks } from '../schemas/requestSlaClocks'
import type { SlaConfig } from '../types/SlaConfig'

import SlaConfigService from './SlaConfigService'
import SlaQueryService from './SlaQueryService'

import database from '@/core/database'
import { departments } from '@/features/departments/schemas/departments'
import { BusinessImpact } from '@/features/requests/enums/BusinessImpact'
import { RequestModule } from '@/features/requests/enums/RequestModule'
import { requests } from '@/features/requests/schemas/requests'
import type { RequestAccess } from '@/features/requests/types/RequestAccess'

type Translate = (key: string) => string

const num = (value: unknown): number => (value === null || value === undefined ? 0 : Number(value))
const hours = (minutes: unknown): number | null =>
	minutes === null || minutes === undefined ? null : Math.round((Number(minutes) / 60) * 10) / 10
const rate = (met: number, evaluated: number): number | null =>
	evaluated > 0 ? Math.round((met / evaluated) * 100) : null

const clocks = requestSlaClocks
const isOpenRunning = sql`${clocks.outcome} = ${SlaClockOutcome.Open} and ${clocks.pausedAt} is null`
/** Missed its target: finished late, or still running past the deadline. */
const breachedSql = sql`(${clocks.outcome} = ${SlaClockOutcome.Breached} or (${isOpenRunning} and ${clocks.dueAt} <= now()))`
/** Has a verdict already: finished, or running past the deadline. A clock still inside its target counts for nothing yet. */
const evaluatedSql = sql`(${clocks.outcome} in (${SlaClockOutcome.Met}, ${SlaClockOutcome.Breached}) or (${isOpenRunning} and ${clocks.dueAt} <= now()))`
const closedSql = sql`${clocks.outcome} in (${SlaClockOutcome.Met}, ${SlaClockOutcome.Breached})`
const atRiskSql = sql`(${isOpenRunning} and ${clocks.riskAt} <= now() and ${clocks.dueAt} > now())`

export default class SlaAnalyticsService {
	/** The part of a request that decides who has to act on a clock right now. */
	private static ownedBy(access: RequestAccess): SQL {
		const hod =
			access.headedDepartmentIds.length > 0
				? or(eq(requests.approvingHodId, access.user.id), inArray(requests.departmentId, access.headedDepartmentIds))
				: eq(requests.approvingHodId, access.user.id)
		const isTechnology = access.isFullAccess || access.isTechHead || access.isTech
		const decidesTechReview = access.isFullAccess || access.isTechHead

		return or(
			and(eq(clocks.stage, SlaStage.HodDecision), hod),
			decidesTechReview ? eq(clocks.stage, SlaStage.TechReview) : undefined,
			isTechnology ? inArray(clocks.stage, [SlaStage.Assessment, SlaStage.Delivery]) : undefined
		) as SQL
	}

	/**
	 * Response time numbers for the dashboard, scoped to what the user may see.
	 * `visible` is the request visibility filter, `since` the start of the selected window and `bucketOf` turns a
	 * column into the trend bucket.
	 */
	static async overview(
		access: RequestAccess,
		visible: SQL | undefined,
		since: Date | null,
		bucketOf: (column: typeof requestSlaClocks.startedAt) => SQL<string>,
		t: Translate,
		config?: SlaConfig
	) {
		const settings = config ?? (await SlaConfigService.load())
		const stages = SlaQueryService.visibleStages(access)
		const bucket = bucketOf(clocks.startedAt)

		const inScope = and(
			visible,
			isNull(clocks.deletedAt),
			ne(clocks.outcome, SlaClockOutcome.Cancelled),
			inArray(clocks.stage, stages),
			since ? gte(clocks.startedAt, since) : undefined
		)

		const counts = () => ({
			total: sql<number>`count(*) filter (where ${evaluatedSql})`,
			breached: sql<number>`count(*) filter (where ${breachedSql})`,
		})

		const [totalRows, stageRows, departmentRows, moduleRows, impactRows, trendRows, breachedNowRows, queueRows] =
			await Promise.all([
				database
					.select({
						evaluated: sql<number>`count(*) filter (where ${evaluatedSql})`,
						met: sql<number>`count(*) filter (where ${clocks.outcome} = ${SlaClockOutcome.Met})`,
						open: sql<number>`count(*) filter (where ${clocks.outcome} = ${SlaClockOutcome.Open})`,
						atRisk: sql<number>`count(*) filter (where ${atRiskSql})`,
						breachedOpen: sql<number>`count(*) filter (where ${isOpenRunning} and ${clocks.dueAt} <= now())`,
					})
					.from(clocks)
					.innerJoin(requests, eq(requests.id, clocks.requestId))
					.where(inScope),

				database
					.select({
						stage: clocks.stage,
						evaluated: sql<number>`count(*) filter (where ${evaluatedSql})`,
						breached: sql<number>`count(*) filter (where ${breachedSql})`,
						closed: sql<number>`count(*) filter (where ${closedSql})`,
						avgMinutes: sql<number | null>`avg(${clocks.elapsedMinutes}) filter (where ${closedSql})`,
						medianMinutes: sql<number | null>`percentile_cont(0.5) within group (order by ${clocks.elapsedMinutes}) filter (where ${closedSql})`,
						avgTargetMinutes: sql<number | null>`avg(${clocks.targetMinutes}) filter (where ${closedSql})`,
					})
					.from(clocks)
					.innerJoin(requests, eq(requests.id, clocks.requestId))
					.where(inScope)
					.groupBy(clocks.stage),

				database
					.select({ id: departments.id, name: departments.name, ...counts() })
					.from(clocks)
					.innerJoin(requests, eq(requests.id, clocks.requestId))
					.innerJoin(departments, eq(departments.id, requests.departmentId))
					.where(inScope)
					.groupBy(departments.id, departments.name)
					.having(sql`count(*) filter (where ${evaluatedSql}) > 0`)
					.orderBy(desc(sql`count(*) filter (where ${breachedSql})`), desc(sql`count(*) filter (where ${evaluatedSql})`))
					.limit(8),

				database
					.select({ id: requests.module, ...counts() })
					.from(clocks)
					.innerJoin(requests, eq(requests.id, clocks.requestId))
					.where(and(inScope, sql`${requests.module} is not null`))
					.groupBy(requests.module),

				database
					.select({ id: requests.businessImpact, ...counts() })
					.from(clocks)
					.innerJoin(requests, eq(requests.id, clocks.requestId))
					.where(and(inScope, sql`${requests.businessImpact} is not null`))
					.groupBy(requests.businessImpact),

				database
					.select({ bucket, ...counts() })
					.from(clocks)
					.innerJoin(requests, eq(requests.id, clocks.requestId))
					.where(inScope)
					.groupBy(sql`1`),

				database
					.select({
						id: clocks.id,
						requestId: requests.id,
						code: requests.code,
						title: requests.title,
						stage: clocks.stage,
						dueAt: clocks.dueAt,
						department: departments.name,
					})
					.from(clocks)
					.innerJoin(requests, eq(requests.id, clocks.requestId))
					.leftJoin(departments, eq(departments.id, requests.departmentId))
					.where(and(visible, isNull(clocks.deletedAt), inArray(clocks.stage, stages), sql`${isOpenRunning} and ${clocks.dueAt} <= now()`))
					.orderBy(clocks.dueAt)
					.limit(8),

				// What the signed-in user has to act on, not tied to the window
				database
					.select({
						atRisk: sql<number>`count(*) filter (where ${atRiskSql})`,
						breached: sql<number>`count(*) filter (where ${isOpenRunning} and ${clocks.dueAt} <= now())`,
					})
					.from(clocks)
					.innerJoin(requests, eq(requests.id, clocks.requestId))
					.where(
						and(
							visible,
							isNull(clocks.deletedAt),
							inArray(clocks.stage, stages),
							eq(clocks.outcome, SlaClockOutcome.Open),
							this.ownedBy(access)
						)
					),
			])

		const total = totalRows[0]
		const evaluated = num(total?.evaluated)
		const met = num(total?.met)

		const byStage = new Map(stageRows.map((row) => [row.stage, row]))
		const share = (row: { total: number; breached: number }) => ({
			total: num(row.total),
			breached: num(row.breached),
		})

		const trend = new Map(trendRows.map((row) => [row.bucket, share(row)]))

		return {
			queue: { at_risk: num(queueRows[0]?.atRisk), breached: num(queueRows[0]?.breached) },
			sla: {
				time_zone: settings.settings.timeZone,
				day_minutes: settings.settings.workEndMinute - settings.settings.workStartMinute,
				at_risk_percent: settings.settings.atRiskPercent,
				compliance_rate: rate(met, evaluated),
				evaluated,
				met,
				breached: Math.max(0, evaluated - met),
				open: num(total?.open),
				at_risk_open: num(total?.atRisk),
				breached_open: num(total?.breachedOpen),
				stages: slaStageOrder
					.filter((stage) => stages.includes(stage))
					.map((stage) => {
						const row = byStage.get(stage)
						const stageEvaluated = num(row?.evaluated)

						return {
							id: stage,
							label: t(`enums.sla_stage.${stage}`),
							evaluated: stageEvaluated,
							breached: num(row?.breached),
							compliance_rate: rate(stageEvaluated - num(row?.breached), stageEvaluated),
							avg_hours: hours(row?.avgMinutes),
							median_hours: hours(row?.medianMinutes),
							target_hours: hours(row?.avgTargetMinutes),
						}
					}),
				by_department: departmentRows.map((row) => ({ id: row.id, name: row.name, ...share(row) })),
				by_module: Object.values(RequestModule)
					.map((id) => ({
						id,
						label: t(`enums.request_module.${id}`),
						...share(moduleRows.find((row) => row.id === id) ?? { total: 0, breached: 0 }),
					}))
					.filter((row) => row.total > 0)
					.sort((a, b) => b.breached - a.breached || b.total - a.total),
				by_impact: Object.values(BusinessImpact).map((id) => ({
					id,
					label: t(`enums.business_impact.${id}`).split(' - ')[0],
					...share(impactRows.find((row) => row.id === id) ?? { total: 0, breached: 0 }),
				})),
				trend: [...trend.entries()]
					.sort(([a], [b]) => a.localeCompare(b))
					.map(([date, value]) => ({
						date,
						...value,
						compliance_rate: rate(value.total - value.breached, value.total),
					})),
				breached_now: breachedNowRows.map((row) => ({
					id: row.id,
					request_id: row.requestId,
					code: row.code,
					title: row.title,
					stage: { id: row.stage, label: t(`enums.sla_stage.${row.stage}`) },
					due_at: row.dueAt.toISOString(),
					overdue_hours: hours(settings.calendar.businessMinutesBetween(row.dueAt, new Date())) ?? 0,
					department: row.department,
				})),
			},
		}
	}
}
