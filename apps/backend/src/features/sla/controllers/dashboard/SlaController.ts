import { and, eq, isNull } from 'drizzle-orm'

import { slaStageOrder } from '../../enums/SlaStage'
import { slaHolidays } from '../../schemas/slaHolidays'
import { slaSettings } from '../../schemas/slaSettings'
import { slaTargets } from '../../schemas/slaTargets'
import SlaSerializer from '../../serializers/dashboard/SlaSerializer'
import SlaConfigService, { targetKey } from '../../services/SlaConfigService'
import SlaValidator, { timeToMinutes } from '../../validators/dashboard/SlaValidator'

import database from '@/core/database'
import BadRequestException from '@/core/exceptions/classes/BadRequestException'
import ForbiddenException from '@/core/exceptions/classes/ForbiddenException'
import ResourceNotFoundException from '@/core/exceptions/classes/ResourceNotFoundException'
import type { HTTPContext } from '@/core/http/types/HTTPContext'
import { AccessLevel } from '@/features/access/enums/AccessLevel'
import AccessService from '@/features/access/services/AccessService'
import { defaultAnalyticsRange } from '@/features/analytics/constants/analyticsRanges'
import AnalyticsService from '@/features/analytics/services/AnalyticsService'
import { BusinessImpact } from '@/features/requests/enums/BusinessImpact'

/**
 * The configuration endpoints (settings, holidays, targets) are for full access roles (Super Admin) only.
 * The overview is also open to department heads, scoped to their departments.
 */
export default class SlaController {
	// ----------------------------------------------------------------------------------------------------
	// MARK: Overview (response times for the requests the user may see)
	// ----------------------------------------------------------------------------------------------------
	public static async overview({ response, validator, authUser, i18n }: HTTPContext) {
		const access = await AccessService.resolve(authUser)

		if (access.level === AccessLevel.User) {
			throw new ForbiddenException({
				message: i18n.t('exceptions.Forbidden_Exception_Message'),
				error: 'ERROR_ACCESS_FORBIDDEN',
			})
		}

		const query = await validator.validateQuery(SlaValidator, 'overview')
		const data = await AnalyticsService.slaOverview(access, query.range ?? defaultAnalyticsRange, (key) => i18n.t(key))

		return response.ok({ data })
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Settings (working hours, time zone, at-risk threshold)
	// ----------------------------------------------------------------------------------------------------
	public static async settings({ response, serializer, authUser, i18n }: HTTPContext) {
		await AccessService.requireSuperAdmin(authUser, i18n)

		return response.ok({ data: await serializer.serializeOne(SlaSerializer, 'settings', await SlaConfigService.settings()) })
	}

	public static async updateSettings({ response, validator, serializer, authUser, i18n }: HTTPContext) {
		await AccessService.requireSuperAdmin(authUser, i18n)
		const body = await validator.validateBody(SlaValidator, 'updateSettings')
		const current = await SlaConfigService.settings()

		const start = body.work_start ? timeToMinutes(body.work_start) : current.workStartMinute
		const end = body.work_end ? timeToMinutes(body.work_end) : current.workEndMinute

		if (end <= start) {
			throw new BadRequestException({ message: i18n.t('sla.End_Before_Start_Message'), error: undefined })
		}

		await database
			.update(slaSettings)
			.set({
				timeZone: body.time_zone,
				workDays: body.work_days,
				workStartMinute: start,
				workEndMinute: end,
				atRiskPercent: body.at_risk_percent,
				updatedAt: new Date(),
			})
			.where(eq(slaSettings.id, current.id))

		return response.ok({
			message: i18n.t('sla.Settings_Updated_Message'),
			data: await serializer.serializeOne(SlaSerializer, 'settings', await SlaConfigService.settings()),
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Holidays
	// ----------------------------------------------------------------------------------------------------
	public static async holidays({ response, serializer, authUser, i18n }: HTTPContext) {
		await AccessService.requireSuperAdmin(authUser, i18n)

		const rows = await database
			.select()
			.from(slaHolidays)
			.where(isNull(slaHolidays.deletedAt))
			.orderBy(slaHolidays.day)

		return response.ok({ data: await serializer.serializeMany(SlaSerializer, 'holiday', rows) })
	}

	public static async createHoliday({ response, validator, serializer, authUser, i18n }: HTTPContext) {
		await AccessService.requireSuperAdmin(authUser, i18n)
		const body = await validator.validateBody(SlaValidator, 'createHoliday')

		const [existing] = await database
			.select({ id: slaHolidays.id })
			.from(slaHolidays)
			.where(and(eq(slaHolidays.day, body.day), isNull(slaHolidays.deletedAt)))
			.limit(1)

		if (existing) {
			throw new BadRequestException({ message: i18n.t('sla.Holiday_Exists_Message'), error: undefined })
		}

		// A previously removed holiday on the same day is purged so the unique day is free again
		await database.delete(slaHolidays).where(eq(slaHolidays.day, body.day))

		const [created] = await database.insert(slaHolidays).values({ day: body.day, name: body.name }).returning()

		return response.created({
			message: i18n.t('sla.Holiday_Created_Message'),
			data: await serializer.serializeOne(SlaSerializer, 'holiday', created),
		})
	}

	public static async deleteHoliday({ response, validator, authUser, i18n }: HTTPContext) {
		await AccessService.requireSuperAdmin(authUser, i18n)
		const params = await validator.validateParam(SlaValidator, 'holiday')

		const [holiday] = await database
			.update(slaHolidays)
			.set({ deletedAt: new Date() })
			.where(and(eq(slaHolidays.id, params.id), isNull(slaHolidays.deletedAt)))
			.returning({ id: slaHolidays.id })

		if (!holiday) {
			throw new ResourceNotFoundException({ message: i18n.t('sla.Holiday_Not_Found_Message'), error: undefined })
		}

		return response.ok({ message: i18n.t('sla.Holiday_Deleted_Message') })
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Targets (stage x business impact)
	// ----------------------------------------------------------------------------------------------------
	private static async serializedTargets({ serializer }: Pick<HTTPContext, 'serializer'>) {
		const { targets } = await SlaConfigService.load()
		const rows = slaStageOrder.flatMap((stage) =>
			Object.values(BusinessImpact).map((businessImpact) => ({
				stage,
				businessImpact,
				targetMinutes: targets.get(targetKey(stage, businessImpact)) ?? 0,
			}))
		)

		return serializer.serializeMany(SlaSerializer, 'target', rows)
	}

	public static async targets(context: HTTPContext) {
		await AccessService.requireSuperAdmin(context.authUser, context.i18n)

		return context.response.ok({ data: await this.serializedTargets(context) })
	}

	public static async updateTargets(context: HTTPContext) {
		await AccessService.requireSuperAdmin(context.authUser, context.i18n)
		const body = await context.validator.validateBody(SlaValidator, 'updateTargets')

		await SlaConfigService.ensureDefaults()

		// Only clocks that start from now on use the new targets, running ones keep their snapshot
		for (const target of body.targets) {
			await database
				.update(slaTargets)
				.set({ targetMinutes: Math.round(target.target_hours * 60), updatedAt: new Date() })
				.where(and(eq(slaTargets.stage, target.stage), eq(slaTargets.businessImpact, target.business_impact)))
		}

		return context.response.ok({
			message: context.i18n.t('sla.Targets_Updated_Message'),
			data: await this.serializedTargets(context),
		})
	}
}
