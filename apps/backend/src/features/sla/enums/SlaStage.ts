/** The response times that have a target. Each is its own clock. */
export enum SlaStage {
	HodDecision = 'hod_decision',
	TechReview = 'tech_review',
	Assessment = 'assessment',
	Delivery = 'delivery',
}

export const slaStageOrder: SlaStage[] = [
	SlaStage.HodDecision,
	SlaStage.TechReview,
	SlaStage.Assessment,
	SlaStage.Delivery,
]

/** Stages that only technology people (and full access roles) see in detail. */
export const technologySlaStages: SlaStage[] = [SlaStage.TechReview, SlaStage.Assessment, SlaStage.Delivery]
