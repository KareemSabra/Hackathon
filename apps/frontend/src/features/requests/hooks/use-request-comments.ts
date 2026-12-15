"use client"

import { useCallback } from "react"

import { useAction } from "@/hooks/use-action"
import { useResource } from "@/hooks/use-resource"

import { requestsService } from "../services/requests-service"
import type { CommentKind } from "../types"

export function useRequestComments(token: string | null, requestId: string | null) {
  const comments = useResource(
    token && requestId ? `comments:${requestId}` : null,
    async (signal) => {
      const response = await requestsService.comments(token!, requestId!, signal)

      return response.data
    }
  )

  const add = useAction(
    useCallback(
      (payload: { body: string; kind: CommentKind }) =>
        requestsService.addComment(token!, requestId!, payload),
      [token, requestId]
    )
  )
  const update = useAction(
    useCallback(
      (commentId: string, body: string) =>
        requestsService.updateComment(token!, requestId!, commentId, { body }),
      [token, requestId]
    )
  )
  const remove = useAction(
    useCallback(
      (commentId: string) =>
        requestsService.deleteComment(token!, requestId!, commentId),
      [token, requestId]
    )
  )

  return {
    comments: comments.data,
    isLoading: comments.isLoading,
    error: comments.error,
    reload: comments.reload,
    add: async (payload: { body: string; kind: CommentKind }) => {
      const result = await add.run(payload)

      if (result) comments.reload()

      return result
    },
    update: async (commentId: string, body: string) => {
      const result = await update.run(commentId, body)

      if (result) comments.reload()

      return result
    },
    remove: async (commentId: string) => {
      const result = await remove.run(commentId)

      if (result) comments.reload()

      return result
    },
    isSaving: add.isPending || update.isPending || remove.isPending,
    actionError: add.error ?? update.error ?? remove.error,
  }
}
