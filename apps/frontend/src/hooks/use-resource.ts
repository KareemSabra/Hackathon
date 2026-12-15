"use client"

import { useCallback, useEffect, useEffectEvent, useState } from "react"

type State<T> = { key: string | null; data: T | null; error: unknown }

/**
 * Loads data when `key` changes (use it to describe the query, e.g. the id and filters).
 * While the key is new `isLoading` is true; `reload` refetches and keeps the current data meanwhile.
 */
export function useResource<T>(
  key: string | null,
  fetcher: (signal: AbortSignal) => Promise<T>
) {
  const [state, setState] = useState<State<T>>({
    key: null,
    data: null,
    error: null,
  })
  const [attempt, setAttempt] = useState(0)
  const load = useEffectEvent(fetcher)

  useEffect(() => {
    if (key === null) return

    const controller = new AbortController()

    load(controller.signal)
      .then((data) => setState({ key, data, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return

        setState({ key, data: null, error })
      })

    return () => controller.abort()
  }, [key, attempt])

  const reload = useCallback(() => setAttempt((current) => current + 1), [])
  const setData = useCallback(
    (updater: (current: T) => T) =>
      setState((current) =>
        current.data ? { ...current, data: updater(current.data) } : current
      ),
    []
  )

  const isCurrent = state.key === key

  return {
    data: isCurrent ? state.data : null,
    error: isCurrent ? state.error : null,
    isLoading: key !== null && !isCurrent,
    reload,
    setData,
  }
}
