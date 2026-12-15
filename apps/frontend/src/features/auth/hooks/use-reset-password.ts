"use client"

import { useCallback } from "react"
import { useRouter } from "next/navigation"

import { useAction } from "@/hooks/use-action"

import { authService } from "../services/auth-service"
import { saveSession } from "../services/session"
import type { SetPasswordFormValues } from "../types/schemas"

/** Sets the new password from the reset link, then signs the user in. */
export function useResetPassword(token: string) {
  const router = useRouter()
  const { run, isPending, error, reset } = useAction(authService.resetPassword)

  const submit = useCallback(
    async (values: SetPasswordFormValues) => {
      const response = await run({ token, ...values })

      if (response) {
        saveSession({ user: response.user, token: response.token })
        router.replace("/requests")
      }

      return response
    },
    [run, router, token]
  )

  return { submit, isPending, error, reset }
}
