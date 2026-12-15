import { requestStatusOwners } from '../constants/requestStatusOwners'
import type { Request } from '../types/Request'

import { env } from '@/core/env'
import type I18N from '@/core/i18n'
import EmailService from '@/services/EmailService'

export default class RequestNotificationsService {
	private static link(request: Request): string {
		return `${env.variables.FRONTEND_URL}/requests/${request.id}`
	}

	/** Submission receipt to the requester, plus the approval request (or critical notice) to the HOD. Failures never block the submission. */
	static async notifySubmitted(request: Request, i18n: I18N) {
		const requester = request.requester
		const hod = request.approvingHod
		const params = {
			code: request.code ?? '',
			title: request.title ?? '',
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
			}
		} catch {
			// Notifications are best effort
		}
	}
}
