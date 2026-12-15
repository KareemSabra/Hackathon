import { eq } from 'drizzle-orm'

import Departments from '../../repositories/Departments'
import { departments } from '../../schemas/departments'
import DepartmentsSerializer from '../../serializers/dashboard/DepartmentsSerializer'

import { OrderBy } from '@/core/database/enums/OrderBy'
import type { HTTPContext } from '@/core/http/types/HTTPContext'

export default class DepartmentsController {
	// ----------------------------------------------------------------------------------------------------
	// MARK: List Departments (public, used by the portal sign up form)
	// ----------------------------------------------------------------------------------------------------
	public static async index({ response, serializer }: HTTPContext) {
		const fetchedDepartments = await Departments.findAll({
			filters: [eq(departments.isActive, true)],
			orderBy: [{ column: 'name', direction: OrderBy.Asc }],
		})

		return response.ok({
			data: await serializer.serializeMany(DepartmentsSerializer, 'summary', fetchedDepartments),
		})
	}
}
