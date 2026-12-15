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

/**
 * Statuses of the technology delivery stages. Technology people (and full access roles) see them as they are; everyone
 * else sees a single "With Tech Team" status instead, so they know it is being worked on without the technical detail.
 */
export const techStatuses: RequestStatus[] = [
	RequestStatus.UnderAssessment,
	RequestStatus.Planned,
	RequestStatus.InProgress,
	RequestStatus.Testing,
	RequestStatus.PendingUat,
	RequestStatus.ReadyForRelease,
	RequestStatus.Released,
]

/** What technology staff (not the head) see on the board: their statuses and where requests end up. */
export const technologyBoardStatuses: RequestStatus[] = requestStatusOrder.filter(
	(status) =>
		techStatuses.includes(status) || status === RequestStatus.Closed || status === RequestStatus.DeclinedDeferred
)

/** Display-only status shown to non-technology users instead of the technology statuses. It is not stored. */
export const WITH_TECH_TEAM = 'with_tech_team'

/** What a board column or a list filter can be: a real status, or the grouped "With Tech Team". */
export type RequestStatusFilter = RequestStatus | typeof WITH_TECH_TEAM

export type BoardColumnDefinition = { id: RequestStatusFilter; statuses: RequestStatus[] }
