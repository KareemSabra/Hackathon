import { OrderBy } from '@/core/database/enums/OrderBy'
import type { HTTPContext } from '@/core/http/types/HTTPContext'
import { AttachmentReferenceType } from '@/features/attachments/enums/AttachmentReferenceType'
import { PermissionGroups } from '@/features/permissions/enums/PermissionGroups'

export default class SystemEnumsController {
	// ----------------------------------------------------------------------------------------------------
	// MARK: Index All Enums
	// ----------------------------------------------------------------------------------------------------
	public static async index({ response, i18n }: HTTPContext) {
		function generateEnumOptions<T extends object>(enumType: T, enumName: string): { id: string; title: string }[] {
			return Object.values(enumType).map((value) => ({
				id: value as string,
				title: i18n.t(`enums.${enumName}.${value}`),
			}))
		}

		const enums = {
			order_by: generateEnumOptions(OrderBy, 'order_by'),
			permission_groups: generateEnumOptions(PermissionGroups, 'permission_groups'),
			reference_types: generateEnumOptions(AttachmentReferenceType, 'reference_type'),
		}

		return response.ok(enums)
	}
}
