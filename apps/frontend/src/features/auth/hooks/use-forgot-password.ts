"use client"

import { useAction } from "@/hooks/use-action"

import { authService } from "../services/auth-service"

/** Sends the reset password link to the company email (also used to resend it). */
export function useForgotPassword() {
  return useAction(authService.forgotPassword)
}
