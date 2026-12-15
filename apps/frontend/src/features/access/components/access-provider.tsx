"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

import { useAccessToken } from "@/hooks/use-access-token"

import { accessService } from "../services/access-service"
import type { AccessLevel, MyAccess } from "../types"

type AccessValue = {
  access: MyAccess | null
  level: AccessLevel | null
  isSuperAdmin: boolean
  isDepartmentHead: boolean
  /** Only super admins create, edit and delete users and departments. */
  canManage: boolean
  isLoading: boolean
  refresh: () => void
}

const AccessContext = createContext<AccessValue | null>(null)

/** Loads the signed-in user's access level once for the whole dashboard. */
export function AccessProvider({ children }: { children: ReactNode }) {
  const token = useAccessToken()
  const [access, setAccess] = useState<MyAccess | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!token) return

    const controller = new AbortController()

    accessService
      .me(token, controller.signal)
      .then((response) => {
        setAccess(response.data)
        setIsLoading(false)
      })
      .catch(() => {
        if (controller.signal.aborted) return
        // Fall back to the narrowest view: nothing is shown that the backend would refuse anyway.
        setAccess(null)
        setIsLoading(false)
      })

    return () => controller.abort()
  }, [token, attempt])

  const refresh = useCallback(() => setAttempt((current) => current + 1), [])

  const value = useMemo<AccessValue>(() => {
    const isSuperAdmin = access?.is_super_admin ?? false

    return {
      access,
      level: access?.level ?? null,
      isSuperAdmin,
      isDepartmentHead: access?.is_department_head ?? false,
      canManage: isSuperAdmin,
      isLoading,
      refresh,
    }
  }, [access, isLoading, refresh])

  return <AccessContext.Provider value={value}>{children}</AccessContext.Provider>
}

export function useAccess() {
  const value = useContext(AccessContext)
  if (!value) throw new Error("useAccess must be used inside <AccessProvider>")
  return value
}
