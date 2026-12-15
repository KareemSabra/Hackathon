"use client"

import { useEffect, useState } from "react"

import { departmentsService } from "@/features/departments"
import { useAccessToken } from "@/hooks/use-access-token"

import { usersService } from "../services/users-service"

export type Option = { value: string; label: string }

type OptionsState = {
  options: Option[]
  isLoading: boolean
  error: unknown
}

const INITIAL: OptionsState = { options: [], isLoading: true, error: null }

function useOptions(
  load: ((token: string, signal: AbortSignal) => Promise<Option[]>) | null
) {
  const token = useAccessToken()
  const [state, setState] = useState<OptionsState>(INITIAL)

  useEffect(() => {
    if (!token || !load) return

    const controller = new AbortController()

    load(token, controller.signal)
      .then((options) => setState({ options, isLoading: false, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return
        setState({ options: [], isLoading: false, error })
      })

    return () => controller.abort()
  }, [token, load])

  return state
}

const loadRoles = (token: string, signal: AbortSignal) =>
  usersService
    .roles(token, signal)
    .then((response) =>
      response.data.map((role) => ({ value: role.id, label: role.title }))
    )

const loadDepartments = (token: string, signal: AbortSignal) =>
  departmentsService
    .list(token, { per_page: 100, sort_by: "name", order_by: "asc" }, signal)
    .then((response) =>
      response.data.map((department) => ({
        value: department.id,
        label: department.name,
      }))
    )

/** Roles for the role picker; only loaded while `enabled`. */
export function useRoleOptions(enabled = true) {
  return useOptions(enabled ? loadRoles : null)
}

/** Departments for the department picker / filter; only loaded while `enabled`. */
export function useDepartmentOptions(enabled = true) {
  return useOptions(enabled ? loadDepartments : null)
}
