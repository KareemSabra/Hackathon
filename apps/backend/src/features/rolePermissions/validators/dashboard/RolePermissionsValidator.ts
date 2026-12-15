import { camelCase } from 'change-case'
import { eq, isNull } from 'drizzle-orm'
import { z } from 'zod/v4'

import { rolePermissionColumns, rolePermissions } from '../../schemas/rolePermissions'
import type { PlainRolePermission } from '../../types/PlainRolePermission'

import { OrderBy } from '@/core/database/enums/OrderBy'
import { exists, unique } from '@/core/validator/rules'
import type { ValidatorContext } from '@/core/validator/types/ValidatorContext'
import { permissions } from '@/features/permissions/schemas/permissions'
import { roles } from '@/features/roles/schemas/roles'

export default class RolePermissionsValidator {
	constructor(protected context: ValidatorContext) {}

	list() {
		return z.object({
			sort_by: z
				.string()
				.toLowerCase()
				.transform((value) => camelCase(value) as keyof PlainRolePermission)
				.refine((value) => rolePermissionColumns.includes(value))
				.optional(),
			order_by: z.enum(OrderBy).optional(),
			page: z.preprocess((val) => Number(val), z.number().int().positive()).optional(),
			per_page: z.preprocess((val) => Number(val), z.number().int().positive().min(1)).optional(),
			search: z.string().min(1).max(255).optional(),
			role_id: z
				.uuidv7()
				.check(exists({ table: roles, column: roles.id }))
				.optional(),
		})
	}

	show() {
		return z.object({ id: z.uuidv7() })
	}

	async create() {
		return z.object({
			role_id: z.uuidv7().check(exists({ table: roles, column: roles.id })),
			permission_ids: z.array(
				z
					.number()
					.int()
					.positive()
					.check(exists({ table: permissions, column: permissions.id }))
					.check(
						unique({
							table: rolePermissions,
							column: rolePermissions.permissionId,
							filters: [
								eq(rolePermissions.roleId, this.context.body.role_id as string),
								isNull(rolePermissions.deletedAt),
							],
							message: this.context.i18n.t('role_permissions.Validation.Permission_Ids_Unique_Error'),
						})
					)
			),
		})
	}
}
