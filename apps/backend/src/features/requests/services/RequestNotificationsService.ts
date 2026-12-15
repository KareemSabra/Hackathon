import { requestStatusOwners } from '../constants/requestStatusOwners'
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
}
