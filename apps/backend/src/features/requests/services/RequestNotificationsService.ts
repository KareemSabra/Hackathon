import { requestStatusOwners } from '../constants/requestStatusOwners'
import { RequestStatus, techStatuses, WITH_TECH_TEAM } from '../enums/RequestStatus'
import type { Request } from '../types/Request'

import { env } from '@/core/env'
import type I18N from '@/core/i18n'
import { logger } from '@/core/logger'
import Users from '@/features/users/repositories/Users'
import type { User } from '@/features/users/types/User'
import EmailService from '@/services/EmailService'

export default class RequestNotificationsService {
	private static link(request: Request): string {
		return `${env.variables.FRONTEND_URL}/requests/${request.id}`
	}

	/** The related user when the request row was loaded without that relation. */
	private static async person(loaded: User | null | undefined, id: string | null | undefined): Promise<User | null> {
		if (loaded?.email) return loaded
		if (!id) return null

		return (await Users.find(id, { withBasePreload: false })) as User | null
	}

	/** Submission receipt to the requester, plus the request itself to the head of their department. Failures never block the submission. */
	static async notifySubmitted(request: Request, i18n: I18N) {
		const requester = await this.person(request.requester, request.requesterId)
		const hod = await this.person(request.approvingHod, request.approvingHodId)
		const department = request.department?.name ?? requester?.department?.name ?? i18n.t('requests.Email.Your_Team')
		const params = {
			code: request.code ?? '',
			title: request.title ?? '',
			department,
			link: this.link(request),
		}

		try {
			if (requester) {
				await EmailService.sendEmail({
					to: requester.email,
					receiverName: requester.fullName,
					subject: i18n.t('requests.Email.Receipt_Subject', params),
					content: i18n.t('requests.Email.Receipt_Content', {
						...params,
						name: requester.fullName,
						status: i18n.t(`enums.request_status.${request.status}`),
						owner: i18n.t(`enums.request_owner.${requestStatusOwners[request.status]}`),
					}),
				})
			}

			if (hod) {
				const prefix = request.isExpedited ? 'Hod_Critical' : 'Hod_Approval'

				await EmailService.sendEmail({
					to: hod.email,
					receiverName: hod.fullName,
					subject: i18n.t(`requests.Email.${prefix}_Subject`, params),
					content: i18n.t(`requests.Email.${prefix}_Content`, {
						...params,
						name: hod.fullName,
						requester: requester?.fullName ?? '',
					}),
				})
			} else {
				logger.warn(
					`No department head to email for request ${request.code ?? request.id} (department ${request.departmentId ?? 'none'})`
				)
			}
		} catch (error) {
			logger.error(`Failed to email the department head for request ${request.code ?? request.id}`, error)
		}
	}

	private static escape(value: string): string {
		return value
			.replaceAll('&', '&amp;')
			.replaceAll('<', '&lt;')
			.replaceAll('>', '&gt;')
			.replaceAll('"', '&quot;')
	}

	/**
	 * Tells the requester about a decision (new status, next owner, reason). When the HOD approved, the Head(s) of
	 * Technology are asked to review. Failures never block the decision.
	 */
	static async notifyDecision(
		request: Request,
		decider: User,
		reason: string | null | undefined,
		techHeads: User[],
		i18n: I18N
	) {
		const requester = request.requester

		const params = {
			code: request.code ?? '',
			title: this.escape(request.title ?? ''),
			link: this.link(request),
			decider: this.escape(decider.fullName),
		}

		try {
			if (requester) {
				// Requesters outside technology are told "With Tech Team" instead of the technology statuses
				const masked = techStatuses.includes(request.status) && !requester.isTech && !requester.isTechHead
				const status = i18n.t(`enums.request_status.${masked ? WITH_TECH_TEAM : request.status}`)
				const owner = i18n.t(`enums.request_owner.${masked ? 'technology' : requestStatusOwners[request.status]}`)

				await EmailService.sendEmail({
					to: requester.email,
					receiverName: requester.fullName,
					subject: i18n.t('requests.Email.Decision_Subject', { ...params, status }),
					content: i18n.t('requests.Email.Decision_Content', {
						...params,
						name: requester.fullName,
						status,
						owner,
						reason: reason?.trim()
							? i18n.t('requests.Email.Decision_Reason', { reason: this.escape(reason.trim()) })
							: '',
					}),
				})
			}

			if (request.status === RequestStatus.PendingTechReview) {
				for (const head of techHeads) {
					await EmailService.sendEmail({
						to: head.email,
						receiverName: head.fullName,
						subject: i18n.t('requests.Email.Tech_Review_Subject', params),
						content: i18n.t('requests.Email.Tech_Review_Content', { ...params, name: head.fullName }),
					})
				}
			}
		} catch {
			// Notifications are best effort
		}
	}
}
