import type { AffectedDepartment } from '../enums/AffectedDepartment'
import type { AffectedScope } from '../enums/AffectedScope'
import type { DeviceBrowser } from '../enums/DeviceBrowser'
import type { IssueFrequency } from '../enums/IssueFrequency'
import type { WorkaroundAnswer } from '../enums/WorkaroundAnswer'

/** Fields are optional because drafts are saved with relaxed validation. */
export type DefectDetails = {
	affectedScreen?: string
	stepsToReproduce?: string
	actualResult?: string
	expectedResult?: string
	issueFrequency?: IssueFrequency
	affectedScope?: AffectedScope
	hasWorkaround?: WorkaroundAnswer
	workaroundDescription?: string | null
	deviceBrowser?: DeviceBrowser
	additionalNotes?: string | null
}

export type FeatureDetails = {
	currentProcess?: string
	requestedFunctionality?: string
	expectedOutcome?: string
	affectedDepartments?: AffectedDepartment[]
	preferredDeliveryDate?: string | null
	deadlineReason?: string | null
	additionalDetails?: string | null
}

export type RequestDetails = DefectDetails & FeatureDetails
