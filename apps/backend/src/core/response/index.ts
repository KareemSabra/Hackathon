import type { CreateResponseOptions } from './types/CreateResponseOptions'
import type { ResponseOptions } from './types/ResponseOptions'

export default class ElysiaResponse {
	/**
	 * Creates a new Response object with the given parameters
	 * @param body - The response body
	 * @param headers - The response headers
	 * @param status - The HTTP status code (defaults to 200)
	 * @param statusText - The HTTP status text (defaults to 'OK')
	 * @returns A new Response object
	 * @private
	 */
	private createResponse({ body, headers, status, statusText }: CreateResponseOptions): Response {
		const response = new Response(JSON.stringify(body), {
			headers: { ...headers, 'Content-Type': 'application/json' },
			status: status ?? 200,
			statusText: statusText ?? 'OK',
		})

		return response
	}

	// 1xx Informational responses
	public continue(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 100, statusText: 'Continue', headers: options?.headers })
	}

	public switchingProtocols(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 101, statusText: 'Switching Protocols', headers: options?.headers })
	}

	public processing(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 102, statusText: 'Processing', headers: options?.headers })
	}

	public earlyHints(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 103, statusText: 'Early Hints', headers: options?.headers })
	}

	// 2xx Success responses
	public ok(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 200, statusText: 'OK', headers: options?.headers })
	}

	public created(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 201, statusText: 'Created', headers: options?.headers })
	}

	public accepted(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 202, statusText: 'Accepted', headers: options?.headers })
	}

	public nonAuthoritativeInformation(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({
			body,
			status: 203,
			statusText: 'Non-Authoritative Information',
			headers: options?.headers,
		})
	}

	public noContent(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 204, statusText: 'No Content', headers: options?.headers })
	}

	public resetContent(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 205, statusText: 'Reset Content', headers: options?.headers })
	}

	public partialContent(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 206, statusText: 'Partial Content', headers: options?.headers })
	}

	public multiStatus(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 207, statusText: 'Multi-Status', headers: options?.headers })
	}

	public alreadyReported(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 208, statusText: 'Already Reported', headers: options?.headers })
	}

	// 3xx Redirection messages

	public multipleChoices(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 300, statusText: 'Multiple Choices', headers: options?.headers })
	}

	public movedPermanently(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 301, statusText: 'Moved Permanently', headers: options?.headers })
	}

	public redirect(url: string, status: number = 301): Response {
		return Response.redirect(url, status)
	}

	public found(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 302, statusText: 'Found', headers: options?.headers })
	}

	public seeOther(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 303, statusText: 'See Other', headers: options?.headers })
	}

	public notModified(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 304, statusText: 'Not Modified', headers: options?.headers })
	}

	public temporaryRedirect(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 307, statusText: 'Temporary Redirect', headers: options?.headers })
	}

	public permanentRedirect(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 308, statusText: 'Permanent Redirect', headers: options?.headers })
	}

	// 4xx Client error responses
	public badRequest(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 400, statusText: 'Bad Request', headers: options?.headers })
	}

	public unauthorized(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 401, statusText: 'Unauthorized', headers: options?.headers })
	}

	public paymentRequired(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 402, statusText: 'Payment Required', headers: options?.headers })
	}

	public forbidden(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 403, statusText: 'Forbidden', headers: options?.headers })
	}

	public notFound(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 404, statusText: 'Not Found', headers: options?.headers })
	}

	public methodNotAllowed(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 405, statusText: 'Method Not Allowed', headers: options?.headers })
	}

	public notAcceptable(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 406, statusText: 'Not Acceptable', headers: options?.headers })
	}

	public proxyAuthenticationRequired(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({
			body,
			status: 407,
			statusText: 'Proxy Authentication Required',
			headers: options?.headers,
		})
	}

	public requestTimeout(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 408, statusText: 'Request Timeout', headers: options?.headers })
	}

	public unprocessableEntity(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 422, statusText: 'Unprocessable Entity', headers: options?.headers })
	}

	// 5xx Server error responses
	public internalServerError(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({
			body,
			status: 500,
			statusText: 'Internal Server Error',
			headers: options?.headers,
		})
	}

	public notImplemented(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 501, statusText: 'Not Implemented', headers: options?.headers })
	}

	public badGateway(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 502, statusText: 'Bad Gateway', headers: options?.headers })
	}

	public serviceUnavailable(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 503, statusText: 'Service Unavailable', headers: options?.headers })
	}

	public gatewayTimeout(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 504, statusText: 'Gateway Timeout', headers: options?.headers })
	}

	public httpVersionNotSupported(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({
			body,
			status: 505,
			statusText: 'HTTP Version Not Supported',
			headers: options?.headers,
		})
	}

	public variantAlsoNegotiates(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({
			body,
			status: 506,
			statusText: 'Variant Also Negotiates',
			headers: options?.headers,
		})
	}

	public insufficientStorage(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 507, statusText: 'Insufficient Storage', headers: options?.headers })
	}

	public loopDetected(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 508, statusText: 'Loop Detected', headers: options?.headers })
	}

	public notExtended(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({ body, status: 510, statusText: 'Not Extended', headers: options?.headers })
	}

	public networkAuthenticationRequired(body?: unknown, options?: ResponseOptions): Response {
		return this.createResponse({
			body,
			status: 511,
			statusText: 'Network Authentication Required',
			headers: options?.headers,
		})
	}

	public buffer(body: ArrayBuffer, options?: ResponseOptions): Response {
		return new Response(body, {
			headers: { ...options?.headers, 'Content-Type': 'application/octet-stream' },
		})
	}
}
