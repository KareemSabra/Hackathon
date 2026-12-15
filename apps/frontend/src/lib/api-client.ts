export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1/dashboard"

export type ApiFieldError = {
  field: string
  message: string
}

/**
 * - `server`: the backend answered with a (already localized) message
 * - `network`: the backend could not be reached
 * - `unknown`: anything else; the UI shows its own translated message
 */
export type ApiErrorCode = "server" | "network" | "unknown"

/** Error thrown for every non-2xx response, shaped after the backend error body. */
export class ApiError extends Error {
  status: number
  fieldErrors: ApiFieldError[]
  code: ApiErrorCode

  constructor(
    message: string,
    status: number,
    fieldErrors: ApiFieldError[] = [],
    code: ApiErrorCode = "server"
  ) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.fieldErrors = fieldErrors
    this.code = code
  }
}

/** The backend localizes its messages from this header, so it follows the active UI language. */
export function getLanguage() {
  return typeof document === "undefined"
    ? "en"
    : document.documentElement.lang || "en"
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE"
  /** A plain object is sent as JSON, a `FormData` as multipart (file uploads). */
  body?: unknown
  token?: string | null
  signal?: AbortSignal
}

export async function apiRequest<T>(
  path: string,
  { method = "GET", body, token, signal }: RequestOptions = {}
): Promise<T> {
  let response: Response

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      signal,
      headers: {
        Accept: "application/json",
        "Accept-Language": getLanguage(),
        ...(body === undefined || body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
            ? body
            : JSON.stringify(body),
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error
    }

    throw new ApiError("", 0, [], "network")
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(
      data?.message ?? "",
      response.status,
      Array.isArray(data?.errors) ? data.errors : [],
      data?.message ? "server" : "unknown"
    )
  }

  return data as T
}
