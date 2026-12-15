import { RequestStatus } from '../enums/RequestStatus'

/** Current owner of each status (PDF section 3). Keys match `enums.request_owner` in the locales. */
export const requestStatusOwners: Record<RequestStatus, string> = {
	[RequestStatus.PendingHodApproval]: 'hod',
	[RequestStatus.HodRejection]: 'hod',
	[RequestStatus.PendingTechReview]: 'product',
	[RequestStatus.UnderAssessment]: 'product_engineering',
	[RequestStatus.Planned]: 'product_engineering',
	[RequestStatus.InProgress]: 'engineering',
	[RequestStatus.Testing]: 'qa',
	[RequestStatus.PendingUat]: 'requester',
	[RequestStatus.ReadyForRelease]: 'tech_head_engineering',
	[RequestStatus.Released]: 'technology',
	[RequestStatus.Closed]: 'technology_requester',
	[RequestStatus.DeclinedDeferred]: 'decision_owner',
}
