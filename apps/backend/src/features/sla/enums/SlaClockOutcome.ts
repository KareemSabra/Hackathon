/** How a clock ended. `Open` while it is still running (or paused). */
export enum SlaClockOutcome {
	Open = 'open',
	Met = 'met',
	Breached = 'breached',
	/** Ended without a response being possible, e.g. the request was declined during delivery. Not counted in compliance. */
	Cancelled = 'cancelled',
}
