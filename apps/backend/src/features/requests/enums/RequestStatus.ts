export enum RequestStatus {
	PendingHodApproval = 'pending_hod_approval',
	HodRejection = 'hod_rejection',
	PendingTechReview = 'pending_tech_review',
	UnderAssessment = 'under_assessment',
	Planned = 'planned',
	InProgress = 'in_progress',
	Testing = 'testing',
	PendingUat = 'pending_uat',
	ReadyForRelease = 'ready_for_release',
	Released = 'released',
	Closed = 'closed',
	DeclinedDeferred = 'declined_deferred',
}

/** Board columns order (PDF section 3). */
export const requestStatusOrder: RequestStatus[] = [
	RequestStatus.PendingHodApproval,
	RequestStatus.HodRejection,
	RequestStatus.PendingTechReview,
	RequestStatus.UnderAssessment,
	RequestStatus.Planned,
	RequestStatus.InProgress,
	RequestStatus.Testing,
	RequestStatus.PendingUat,
	RequestStatus.ReadyForRelease,
	RequestStatus.Released,
	RequestStatus.Closed,
	RequestStatus.DeclinedDeferred,
]
