import {
	convertToModelMessages,
	createGateway,
	createUIMessageStreamResponse,
	isStepCount,
	streamText,
	toUIMessageStream,
	validateUIMessages,
} from 'ai'

import AssistantToolsService from '../../services/AssistantToolsService'
import AssistantValidator from '../../validators/dashboard/AssistantValidator'

import type { HTTPContext } from '@/core/http/types/HTTPContext'
import RequestsService from '@/features/requests/services/RequestsService'
import type { RequestAccess } from '@/features/requests/types/RequestAccess'

/** Who the user is, in words, so the model frames answers for their role. */
function describeRole(access: RequestAccess): string {
	if (access.isFullAccess) return 'a super admin who sees every request in the company'
	if (access.isTechHead) return 'the Head of Technology, who sees every request and approves technology reviews'
	if (access.isTech) return 'a member of the technology team, who sees requests in the technology stages'
	if (access.headedDepartmentIds.length > 0) return 'a department head, who sees their own and their department\'s requests'

	return 'an employee who sees only the requests they raised'
}

function instructions(access: RequestAccess, arabic: boolean): string {
	return [
		'You are Radar Assistant, the analyst inside Denamo Radar, the internal system where employees raise defects and ' +
			'feature requests that go through department head (HOD) approval, technology review, assessment and delivery, ' +
			'each stage with an SLA measured in business hours.',
		`You are talking to ${access.user.fullName}, ${describeRole(access)}. Your tools only return what they may see; ` +
			'never guess about data outside it.',
		`Today is ${new Date().toISOString().slice(0, 10)}.`,
		'How to answer:',
		'- Always fetch data with the tools before stating a number. Never invent figures, codes or names.',
		'- Lead with the answer, then the evidence. Point out what matters: SLA breaches and risks, bottlenecks, ' +
			'critical or aging open items, trends against the previous period, and departments or modules that stand out.',
		'- End with 1-3 concrete next steps when the user asks for insights or recommendations.',
		'- Refer to requests by their code. Use short Markdown: headings only when needed, bullets, and small tables for comparisons.',
		'- If the data is empty or too small to conclude anything, say so plainly.',
		'- Stay on Denamo Radar and its data; politely decline unrelated tasks.',
		'- Reply in the same language as the user\'s latest message, and write the whole reply in that one language ' +
			'(keep request codes and numbers as they are, never mix in words from other languages).' +
			(arabic ? ' If the message has no clear language, reply in Arabic.' : ''),
	].join('\n')
}

export default class AssistantController {
	// ----------------------------------------------------------------------------------------------------
	// MARK: Chat (streams an AI SDK UI message stream)
	// ----------------------------------------------------------------------------------------------------
	public static async chat({ request, response, validator, authUser, i18n, env, logger }: HTTPContext) {
		const apiKey = env.get('AI_GATEWAY_API_KEY')

		if (!apiKey) {
			return response.serviceUnavailable({ message: i18n.t('assistant.Not_Configured_Message') })
		}

		const body = await validator.validateBody(AssistantValidator, 'chat')
		const access = await RequestsService.getAccess(authUser)
		const tools = AssistantToolsService.build(access, (key) => i18n.t(key))

		let messages
		try {
			messages = await validateUIMessages({ messages: body.messages, tools: tools as never })
		} catch {
			return response.badRequest({ message: i18n.t('exceptions.Body_Validation_Exception_Message') })
		}

		const gateway = createGateway({ apiKey })
		const result = streamText({
			model: gateway(env.get('AI_MODEL')),
			instructions: instructions(access, i18n.isCurrentLocale('ar')),
			messages: await convertToModelMessages(messages, { tools }),
			tools,
			stopWhen: isStepCount(8),
			abortSignal: request.signal,
		})

		return createUIMessageStreamResponse({
			stream: toUIMessageStream({
				stream: result.stream,
				tools,
				onError: (error) => {
					logger.error(`Assistant chat failed: ${error instanceof Error ? error.message : String(error)}`)

					return i18n.t('assistant.Failed_Message')
				},
			}),
		})
	}
}
