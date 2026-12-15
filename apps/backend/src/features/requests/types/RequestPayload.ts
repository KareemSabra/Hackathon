import type { AffectedDepartment } from '../enums/AffectedDepartment'
import type { AffectedScope } from '../enums/AffectedScope'
import type { BusinessImpact } from '../enums/BusinessImpact'
import type { DeviceBrowser } from '../enums/DeviceBrowser'
import type { IssueFrequency } from '../enums/IssueFrequency'
import type { RequestModule } from '../enums/RequestModule'
import type { RequestType } from '../enums/RequestType'
import type { WorkaroundAnswer } from '../enums/WorkaroundAnswer'

/**
 * Normalized body of create/update. Everything but `type` is optional because drafts are saved with relaxed
 * validation; submitted requests are validated strictly by `RequestsValidator`.
 */
export type RequestPayload = {
	type: RequestType
	save_as_draft?: boolean
	module?: RequestModule | null
	module_other?: string | null
	title?: string | null
	business_impact?: BusinessImpact | null
	related_record_id?: string | null
	// Defect
	affected_screen?: string | null
	steps_to_reproduce?: string | null
	actual_result?: string | null
	expected_result?: string | null
	issue_frequency?: IssueFrequency | null
	affected_scope?: AffectedScope | null
	has_workaround?: WorkaroundAnswer | null
	workaround_description?: string | null
	device_browser?: DeviceBrowser | null
	additional_notes?: string | null
	evidence_ids?: string[]
	// Feature
	current_process?: string | null
	requested_functionality?: string | null
	expected_outcome?: string | null
	affected_departments?: AffectedDepartment[] | null
	preferred_delivery_date?: string | null
	deadline_reason?: string | null
	additional_details?: string | null
	supporting_ids?: string[]
}
