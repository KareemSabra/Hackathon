"use client"

import { useCallback } from "react"

import { useAction } from "@/hooks/use-action"
import { useResource } from "@/hooks/use-resource"

import { requestsService } from "../services/requests-service"

export function useRequestDrafts(token: string | null, enabled: boolean) {
  const drafts = useResource(token && enabled ? "drafts" : null, async (signal) => {
    const response = await requestsService.list(
      token!,
      { is_draft: true, per_page: 50 },
      signal
    )

    return response.data
  })

  const removeDraft = useCallback(
    (id: string) => requestsService.remove(token!, id),
    [token]
  )
  const removal = useAction(removeDraft)

  return {
    drafts: drafts.data,
    isLoading: drafts.isLoading,
    error: drafts.error,
    reload: drafts.reload,
    remove: async (id: string) => {
      const result = await removal.run(id)

      if (result) drafts.reload()

      return result
    },
  }
}
