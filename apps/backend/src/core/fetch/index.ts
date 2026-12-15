import { Fetchly } from 'fetchly'

export const fetch = new Fetchly({
	timeout: 20_000,
	showLogs: true,
})
