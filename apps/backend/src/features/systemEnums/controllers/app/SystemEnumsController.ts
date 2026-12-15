import { OrderBy } from '@/core/database/enums/OrderBy'
import type { HTTPContext } from '@/core/http/types/HTTPContext'
import { AttachmentReferenceType } from '@/features/attachments/enums/AttachmentReferenceType'
import { PermissionGroups } from '@/features/permissions/enums/PermissionGroups'
import { RequestCommentKind } from '@/features/requestComments/enums/RequestCommentKind'
import { AffectedDepartment } from '@/features/requests/enums/AffectedDepartment'
import { AffectedScope } from '@/features/requests/enums/AffectedScope'
import { BusinessImpact } from '@/features/requests/enums/BusinessImpact'
import { DeviceBrowser } from '@/features/requests/enums/DeviceBrowser'
import { IssueFrequency } from '@/features/requests/enums/IssueFrequency'
import { RequestModule } from '@/features/requests/enums/RequestModule'
import { RequestStatus } from '@/features/requests/enums/RequestStatus'
import { RequestType } from '@/features/requests/enums/RequestType'
import { WorkaroundAnswer } from '@/features/requests/enums/WorkaroundAnswer'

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
			request_types: generateEnumOptions(RequestType, 'request_type'),
			request_statuses: generateEnumOptions(RequestStatus, 'request_status'),
			request_modules: generateEnumOptions(RequestModule, 'request_module'),
			business_impacts: generateEnumOptions(BusinessImpact, 'business_impact'),
			issue_frequencies: generateEnumOptions(IssueFrequency, 'issue_frequency'),
			affected_scopes: generateEnumOptions(AffectedScope, 'affected_scope'),
			device_browsers: generateEnumOptions(DeviceBrowser, 'device_browser'),
			workaround_answers: generateEnumOptions(WorkaroundAnswer, 'workaround_answer'),
			affected_departments: generateEnumOptions(AffectedDepartment, 'affected_department'),
			request_comment_kinds: generateEnumOptions(RequestCommentKind, 'request_comment_kind'),
		}

		return response.ok(enums)
	}
}
