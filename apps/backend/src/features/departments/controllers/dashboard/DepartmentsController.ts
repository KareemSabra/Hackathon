import DepartmentsPolicy from '../../policies/DepartmentsPolicy'
import Departments from '../../repositories/Departments'
import { departments } from '../../schemas/departments'
import DepartmentsSerializer from '../../serializers/dashboard/DepartmentsSerializer'
import type { Department } from '../../types/Department'
import DepartmentsValidator from '../../validators/dashboard/DepartmentsValidator'

import { appConfig } from '@/config/appConfig'
import { OrderBy } from '@/core/database/enums/OrderBy'
import type { PaginatedResults } from '@/core/drizzle/types/PaginatedResults'
import type { HTTPContext } from '@/core/http/types/HTTPContext'
import { LogAction } from '@/enums/Action'
import { LogReferenceType } from '@/features/logs/enums/LogReferenceType'
import LogService from '@/features/logs/services/LogService'

export default class DepartmentsController {
	// ----------------------------------------------------------------------------------------------------
	// MARK: List Departments (public, used by the portal sign up form)
	// ----------------------------------------------------------------------------------------------------
	public static async publicIndex({ response, serializer }: HTTPContext) {
		const fetchedDepartments = await Departments.findAll({
			orderBy: [{ column: 'name', direction: OrderBy.Asc }],
			withBasePreload: false,
		})

		return response.ok({
			data: await serializer.serializeMany(DepartmentsSerializer, 'summary', fetchedDepartments),
		})
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: List Departments
	// ----------------------------------------------------------------------------------------------------
	public static async index({ response, validator, serializer, bouncer }: HTTPContext) {
		await bouncer.authorize(DepartmentsPolicy, 'canList')
		const query = await validator.validateQuery(DepartmentsValidator, 'list')

		const fetchedDepartments: PaginatedResults<Department> = await Departments.paginateAll({
			orderBy: [
				{
					column: query.sort_by ?? appConfig.database.sortBy,
					direction: query.order_by ?? appConfig.database.orderBy,
				},
			],
			search: { columns: [{ column: departments.name }], value: query.search },
			page: query.page,
			perPage: query.per_page,
		})

		return response.ok(await serializer.serializePaginated(DepartmentsSerializer, 'brief', fetchedDepartments))
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Show Department
	// ----------------------------------------------------------------------------------------------------
	public static async show({ response, validator, serializer, i18n, bouncer }: HTTPContext) {
		await bouncer.authorize(DepartmentsPolicy, 'canShow')
		const params = await validator.validateParam(DepartmentsValidator, 'show')

		const department: Department = await Departments.findOrFail(params.id, {
			message: i18n.t('departments.Department_Not_Found_Message'),
		})

		return response.ok(await serializer.serializeOne(DepartmentsSerializer, 'full', department))
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Create Department
	// ----------------------------------------------------------------------------------------------------
	public static async create({ response, validator, serializer, authUser, bouncer }: HTTPContext) {
		await bouncer.authorize(DepartmentsPolicy, 'canCreate')
		const body = await validator.validateBody(DepartmentsValidator, 'create')

		const department = await Departments.create({
			name: body.name,
			headId: body.head_id,
		})

		await LogService.logCreate<Department>({
			referenceId: department.id,
			referenceType: LogReferenceType.Department,
			userId: await authUser.userId,
			action: LogAction.Create,
			newValue: department,
		})

		return response.created(await serializer.serializeOne(DepartmentsSerializer, 'upserted', department))
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Update Department
	// ----------------------------------------------------------------------------------------------------
	public static async update({ response, validator, serializer, authUser, i18n, bouncer }: HTTPContext) {
		await bouncer.authorize(DepartmentsPolicy, 'canUpdate')
		const params = await validator.validateParam(DepartmentsValidator, 'show')
		const body = await validator.validateBody(DepartmentsValidator, 'update')

		const oldDepartment: Department = await Departments.findOrFail(params.id, {
			message: i18n.t('departments.Department_Not_Found_Message'),
		})

		const department: Department = await Departments.update(params.id, {
			name: body.name,
			headId: body.head_id,
		})

		await LogService.logUpdate<Department>({
			referenceId: department.id,
			referenceType: LogReferenceType.Department,
			userId: await authUser.userId,
			oldValue: oldDepartment,
			newValue: department,
		})

		return response.ok(await serializer.serializeOne(DepartmentsSerializer, 'upserted', department))
	}

	// ----------------------------------------------------------------------------------------------------
	// MARK: Delete Department
	// ----------------------------------------------------------------------------------------------------
	public static async delete({ response, validator, i18n, authUser, bouncer }: HTTPContext) {
		await bouncer.authorize(DepartmentsPolicy, 'canDelete')
		const params = await validator.validateParam(DepartmentsValidator, 'show')

		const department: Department = await Departments.findOrFail(params.id, {
			message: i18n.t('departments.Department_Not_Found_Message'),
		})

		await Departments.softDelete(department.id)

		await LogService.logDelete({
			referenceId: department.id,
			referenceType: LogReferenceType.Department,
			userId: await authUser.userId,
			action: LogAction.Delete,
			oldValue: department.name,
		})

		return response.ok({ message: i18n.t('departments.Department_Deleted_Successfully_Message') })
	}

}
