"use client"

import { useCallback } from "react"
import { useRouter } from "next/navigation"

import { useAction } from "@/hooks/use-action"

import { authService } from "../services/auth-service"
import { saveSession } from "../services/session"
import type { SetPasswordFormValues } from "../types/schemas"

/** Creates the password from the verification link, then signs the user in. */
export function useSetPassword(token: string) {
  const router = useRouter()
  const { run, isPending, error, reset } = useAction(authService.setPassword)

  const submit = useCallback(
    async (values: SetPasswordFormValues) => {
      const response = await run({ token, ...values })

      if (response) {
        saveSession({ user: response.user, token: response.token })
        router.replace("/dashboard")
      }

      return response
    },
    [run, router, token]
  )

  return { submit, isPending, error, reset }
}
