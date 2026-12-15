"use client"

import { useCallback } from "react"
import { useRouter } from "next/navigation"

import { useAction } from "@/hooks/use-action"

import { authService } from "../services/auth-service"
import { saveSession } from "../services/session"
import type { LoginFormValues } from "../types/schemas"

export function useLogin() {
  const router = useRouter()
  const { run, isPending, error, reset } = useAction(authService.login)

  const submit = useCallback(
    async (values: LoginFormValues) => {
      const response = await run({
        identifier: values.identifier,
        password: values.password,
      })

      if (response) {
        saveSession({ user: response.user, token: response.token })
        router.replace("/dashboard")
      }

      return response
    },
    [run, router]
  )

  return { submit, isPending, error, reset }
}
