/** What a clock (or a request, taking its worst clock) looks like right now. */
export enum SlaStatus {
	OnTrack = 'on_track',
	AtRisk = 'at_risk',
	Breached = 'breached',
	Paused = 'paused',
	Met = 'met',
	MetLate = 'met_late',
}
