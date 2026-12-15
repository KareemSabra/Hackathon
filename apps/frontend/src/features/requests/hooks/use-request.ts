"use client"

import { useResource } from "@/hooks/use-resource"

import { requestsService } from "../services/requests-service"

/** A single request with everything the details page and the quick view need. */
export function useRequest(token: string | null, id: string | null) {
  const request = useResource(token && id ? `request:${id}` : null, (signal) =>
    requestsService.get(token!, id!, signal)
  )

  return {
    request: request.data,
    isLoading: request.isLoading,
    error: request.error,
    reload: request.reload,
  }
}

export function useRequestHistory(token: string | null, id: string | null) {
  const history = useResource(token && id ? `history:${id}` : null, async (signal) => {
    const response = await requestsService.history(token!, id!, signal)

    return response.data
  })

  return {
    history: history.data,
    isLoading: history.isLoading,
    error: history.error,
    reload: history.reload,
  }
}

export function useSubmissionContext(token: string | null) {
  const context = useResource(token ? "context" : null, (signal) =>
    requestsService.context(token!, signal)
  )

  return { context: context.data, isLoading: context.isLoading }
}
