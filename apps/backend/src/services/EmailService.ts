import { Resend } from 'resend'

import { env } from '@/core/env'
import { logger } from '@/core/logger'

type SendEmailParams = {
	from?: string
	senderName?: string
	to: string
	receiverName: string
	subject: string
	content: string
}

export default class EmailService {
	public static async sendEmail({
		from = env.get('SENDER_EMAIL'),
		senderName = env.get('SENDER_NAME'),
		to,
		receiverName,
		subject,
		content,
	}: SendEmailParams) {
		const resend = new Resend(env.get('RESEND_API_KEY'))

		await resend.emails
			.send({
				from: `${senderName} <${from}>`,
				to: `${receiverName} <${to}>`,
				subject,
				html: content,
			})
			.catch((error) => {
				logger.error(error)
			})
	}
}
