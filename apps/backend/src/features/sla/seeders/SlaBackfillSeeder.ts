import RequestSlaService from '../services/RequestSlaService'

export default class SlaBackfillSeeder {
	/** Rebuilds the SLA clocks of every submitted request from its status history. Idempotent. */
	static async seed() {
		await RequestSlaService.rebuildAll()
	}
}
