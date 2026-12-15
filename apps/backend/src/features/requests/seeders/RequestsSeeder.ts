import { eq, sql } from 'drizzle-orm'

import { requestConfig } from '../constants/requestConfig'
import { BusinessImpact } from '../enums/BusinessImpact'
import { RequestModule } from '../enums/RequestModule'
import { RequestStatus } from '../enums/RequestStatus'
import { RequestType } from '../enums/RequestType'
import { requests } from '../schemas/requests'
import type { RequestDetails } from '../types/RequestDetails'

import database from '@/core/database'
import { requestStatusHistory } from '@/features/requestStatusHistory/schemas/requestStatusHistory'
import RequestSlaService from '@/features/sla/services/RequestSlaService'
import SlaConfigService from '@/features/sla/services/SlaConfigService'
import { users } from '@/features/users/schemas/users'

type Outcome = {
	hod?: { approve: true } | { reject: string }
	tech?: { approve: true } | { decline: string }
	/** Technology statuses reached after the tech review approved it (in order). */
	then?: RequestStatus[]
}

type DemoRequest = {
	type: RequestType
	title: string
	module: RequestModule
	businessImpact: BusinessImpact
	details: RequestDetails
	/** Where the request should end up, so every action can be tested. */
	outcome?: Outcome
	/** How long ago it was submitted. Backdates the history so the SLA clocks show on-track, at-risk and breached examples. */
	ageHours: number
}

const feature = (
	title: string,
	module: RequestModule,
	businessImpact: BusinessImpact,
	ageHours: number,
	outcome?: Outcome
): DemoRequest => ({
	type: RequestType.Feature,
	title,
	module,
	businessImpact,
	ageHours,
	outcome,
	details: {
		currentProcess: 'The team does this by hand in spreadsheets every week.',
		requestedFunctionality: 'Add a screen that does it automatically and exports the result.',
		expectedOutcome: 'Less manual work and fewer mistakes.',
		affectedDepartments: ['commercial', 'finance'] as never,
	},
})

const defect = (
	title: string,
	module: RequestModule,
	businessImpact: BusinessImpact,
	ageHours: number,
	outcome?: Outcome
): DemoRequest => ({
	type: RequestType.Defect,
	title,
	module,
	businessImpact,
	ageHours,
	outcome,
	details: {
		affectedScreen: 'Orders / Order details',
		stepsToReproduce: '1. Open an order\n2. Click Save\n3. Nothing happens',
		actualResult: 'The page freezes and the changes are lost.',
		expectedResult: 'The order is saved and a confirmation is shown.',
		issueFrequency: 'often' as never,
		affectedScope: 'my_team' as never,
		hasWorkaround: 'no' as never,
		deviceBrowser: 'chrome' as never,
	},
})

/** Sample requests in every approval state, written by the Sales employee. */
const demoRequests: DemoRequest[] = [
	// Waiting for the Sales HOD (log in as sales.hod to approve or reject)
	feature('Demo: Bulk price update for customers', RequestModule.SalesCustomers, BusinessImpact.High, 2),
	feature('Demo: Export open orders to Excel', RequestModule.SalesCustomers, BusinessImpact.Medium, 30),
	defect('Demo: Order page freezes on save', RequestModule.SalesCustomers, BusinessImpact.High, 96),
	defect('Demo: Wrong total on supplier invoice', RequestModule.PurchasingSuppliers, BusinessImpact.Medium, 1),
	// Approved by the HOD, waiting for the Head of Technology (log in as tech.head)
	feature('Demo: Barcode scanning in the worker app', RequestModule.WorkerApp, BusinessImpact.Medium, 20, {
		hod: { approve: true },
	}),
	feature('Demo: Delivery slot picker for couriers', RequestModule.CourierApp, BusinessImpact.Low, 150, {
		hod: { approve: true },
	}),
	// Critical defects skip the HOD and go straight to tech review
	defect('Demo: Warehouse stock counts are wrong', RequestModule.InventoryWarehousing, BusinessImpact.Critical, 30),
	// Already decided
	feature('Demo: Dark mode for the dashboard', RequestModule.Other, BusinessImpact.Low, 72, {
		hod: { reject: 'Not a priority this quarter.' },
	}),
	feature('Demo: Supplier scorecards', RequestModule.PurchasingSuppliers, BusinessImpact.Medium, 100, {
		hod: { approve: true },
		tech: { approve: true },
	}),
	// In the technology statuses (log in as tech.head or tech.member to drag them along, and to close them)
	feature('Demo: Customer statement PDF', RequestModule.SalesCustomers, BusinessImpact.Medium, 200, {
		hod: { approve: true },
		tech: { approve: true },
		then: [RequestStatus.Planned],
	}),
	defect('Demo: Courier app crashes on login', RequestModule.CourierApp, BusinessImpact.High, 220, {
		hod: { approve: true },
		tech: { approve: true },
		then: [RequestStatus.Planned, RequestStatus.InProgress],
	}),
	feature('Demo: Pick list printing', RequestModule.InventoryWarehousing, BusinessImpact.Medium, 260, {
		hod: { approve: true },
		tech: { approve: true },
		then: [RequestStatus.Planned, RequestStatus.InProgress, RequestStatus.Testing],
	}),
	feature('Demo: Saved customer filters', RequestModule.SalesCustomers, BusinessImpact.Low, 300, {
		hod: { approve: true },
		tech: { approve: true },
		then: [
			RequestStatus.Planned,
			RequestStatus.InProgress,
			RequestStatus.Testing,
			RequestStatus.PendingUat,
			RequestStatus.ReadyForRelease,
			RequestStatus.Released,
		],
	}),
	defect('Demo: Catalog images do not load', RequestModule.CatalogMasterData, BusinessImpact.Low, 340, {
		hod: { approve: true },
		tech: { decline: 'Cannot reproduce, please open a new request with more details.' },
	}),
]

/** When the n-th transition happened: evenly spread, so the request sat in its current status for one step. */
const stepAt = (submittedAt: Date, ageMs: number, step: number, steps: number) =>
	new Date(submittedAt.getTime() + (step * ageMs) / (steps + 1))

const find = async (email: string) => {
	const [user] = await database.select().from(users).where(eq(users.email, email))

	if (!user) throw new Error('Run the department_heads seeder first')

	return user
}

const record = (
	requestId: string,
	fromStatus: RequestStatus | null,
	toStatus: RequestStatus,
	changedById: string,
	reason: string | null,
	at: Date
) =>
	database
		.insert(requestStatusHistory)
		.values({ requestId, fromStatus, toStatus, changedById, reason, createdAt: at })

const moveTo = async (
	requestId: string,
	from: RequestStatus,
	to: RequestStatus,
	changedById: string,
	reason: string | null,
	at: Date
) => {
	await database.update(requests).set({ status: to, updatedAt: at }).where(eq(requests.id, requestId))
	await record(requestId, from, to, changedById, reason, at)
}

/**
 * Plain database access on purpose: the repositories import the server, which breaks when seeding from the CLI.
 */
export default class RequestsSeeder {
	/** Idempotent: only creates the demo requests that are missing. Needs the department_heads seeder first. */
	static async seed() {
		const employee = await find('sales.employee@yourparts.com')
		const hod = await find('sales.hod@yourparts.com')
		const techHead = await find('tech.head@yourparts.com')
		const slaConfig = await SlaConfigService.load()

		for (const demo of demoRequests) {
			// Idempotent per request: only the missing demo requests are created
			const [existing] = await database
				.select({ id: requests.id })
				.from(requests)
				.where(eq(requests.title, demo.title))
				.limit(1)

			if (existing) continue

			const isExpedited = demo.type === RequestType.Defect && demo.businessImpact === BusinessImpact.Critical
			const submittedStatus = isExpedited ? RequestStatus.PendingTechReview : RequestStatus.PendingHodApproval

			// Spread the transitions over the request's age, so it has been in its current status for one step
			const steps =
				(demo.outcome?.hod ? 1 : 0) + (demo.outcome?.tech ? 1 : 0) + (demo.outcome?.then?.length ?? 0)
			const ageMs = demo.ageHours * 60 * 60 * 1000
			const submittedAt = new Date(Date.now() - ageMs)
			let step = 0

			const sequence = await database.execute(sql`select nextval('request_code_seq') as value`)
			const code = `${requestConfig.codePrefix}${String(sequence.rows[0]?.value ?? '1').padStart(requestConfig.codeLength, '0')}`

			const [created] = await database
				.insert(requests)
				.values({
					code,
					type: demo.type,
					title: demo.title,
					module: demo.module,
					businessImpact: demo.businessImpact,
					details: demo.details,
					requesterId: employee.id,
					departmentId: employee.departmentId,
					approvingHodId: hod.id,
					status: submittedStatus,
					isExpedited,
					isDraft: false,
					submittedAt,
					createdAt: submittedAt,
				})
				.returning()

			await record(created.id, null, submittedStatus, employee.id, null, submittedAt)

			let status = submittedStatus

			const hodOutcome = demo.outcome?.hod
			const techOutcome = demo.outcome?.tech

			if (hodOutcome && status === RequestStatus.PendingHodApproval) {
				const to = 'reject' in hodOutcome ? RequestStatus.HodRejection : RequestStatus.PendingTechReview

				await moveTo(
					created.id,
					status,
					to,
					hod.id,
					'reject' in hodOutcome ? hodOutcome.reject : null,
					stepAt(submittedAt, ageMs, ++step, steps)
				)
				status = to
			}

			if (techOutcome && status === RequestStatus.PendingTechReview) {
				const to = 'decline' in techOutcome ? RequestStatus.DeclinedDeferred : RequestStatus.UnderAssessment

				await moveTo(
					created.id,
					status,
					to,
					techHead.id,
					'decline' in techOutcome ? techOutcome.decline : null,
					stepAt(submittedAt, ageMs, ++step, steps)
				)
				status = to
			}

			for (const next of demo.outcome?.then ?? []) {
				await moveTo(created.id, status, next, techHead.id, null, stepAt(submittedAt, ageMs, ++step, steps))
				status = next
			}

			// Backdated history, so the clocks are replayed from it
			await RequestSlaService.rebuild({ id: created.id, businessImpact: demo.businessImpact }, slaConfig)
		}
	}
}
