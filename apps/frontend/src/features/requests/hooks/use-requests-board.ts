"use client"

import { useCallback, useMemo, useState } from "react"

import { useResource } from "@/hooks/use-resource"

import { BOARD_PAGE_SIZE } from "../constants"
import { requestsService } from "../services/requests-service"
import type {
  BoardColumn,
  RequestBrief,
  RequestFilters,
  RequestStatus,
} from "../types"

type ExtraColumn = {
  items: RequestBrief[]
  page: number
  hasMore: boolean
  isLoading: boolean
}

type ExtraState = { key: string; columns: Record<string, ExtraColumn> }

export type BoardColumnView = BoardColumn & { isLoadingMore: boolean }

/** Loads the board (first page of every status) and the extra pages requested with `loadMore`. */
export function useRequestsBoard(token: string | null, filters: RequestFilters) {
  const key = token ? JSON.stringify(filters) : null
  const [extra, setExtra] = useState<ExtraState>({ key: "", columns: {} })

  const board = useResource(key, async (signal) => {
    const response = await requestsService.board(
      token!,
      filters,
      BOARD_PAGE_SIZE,
      signal
    )

    return response.data
  })

  // Extra pages belong to the filters they were loaded with; a different filter drops them
  const extraColumns = useMemo(
    () => (extra.key === key ? extra.columns : {}),
    [extra, key]
  )

  const columns: BoardColumnView[] = useMemo(
    () =>
      (board.data ?? []).map((column) => {
        const more = extraColumns[column.status.id]

        return {
          ...column,
          items: more ? [...column.items, ...more.items] : column.items,
          has_more: more ? more.hasMore : column.has_more,
          isLoadingMore: more?.isLoading ?? false,
        }
      }),
    [board.data, extraColumns]
  )

  const loadMore = useCallback(
    async (status: RequestStatus) => {
      if (!token || key === null) return

      const current = extraColumns[status]
      const page = (current?.page ?? 1) + 1

      const update = (patch: Partial<ExtraColumn>) =>
        setExtra((previous) => {
          const columnsOfKey = previous.key === key ? previous.columns : {}
          const base: ExtraColumn = columnsOfKey[status] ?? {
            items: [],
            page: 1,
            hasMore: true,
            isLoading: false,
          }

          return {
            key,
            columns: { ...columnsOfKey, [status]: { ...base, ...patch } },
          }
        })

      update({ isLoading: true })

      try {
        const response = await requestsService.list(token, {
          ...filters,
          status,
          page,
          per_page: BOARD_PAGE_SIZE,
        })

        setExtra((previous) => {
          const columnsOfKey = previous.key === key ? previous.columns : {}
          const base = columnsOfKey[status]

          return {
            key,
            columns: {
              ...columnsOfKey,
              [status]: {
                items: [...(base?.items ?? []), ...response.data],
                page,
                hasMore: response.meta.next_page !== null,
                isLoading: false,
              },
            },
          }
        })
      } catch {
        update({ isLoading: false })
      }
    },
    [token, key, filters, extraColumns]
  )

  /** Refetches the board and forgets the extra pages. */
  const reload = useCallback(() => {
    setExtra({ key: "", columns: {} })
    board.reload()
  }, [board])

  return {
    columns,
    isLoading: board.isLoading,
    error: board.error,
    loadMore,
    reload,
  }
}
