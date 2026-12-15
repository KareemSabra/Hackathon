import SlaConfigService from '../services/SlaConfigService'

export default class SlaSeeder {
	/** Working hours and the default target per stage and impact. Idempotent: never overwrites what an admin changed. */
	static async seed() {
		await SlaConfigService.ensureDefaults()
	}
}
