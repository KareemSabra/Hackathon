"use client"

import { useAction } from "@/hooks/use-action"

import { authService } from "../services/auth-service"

/** Sends the verification link to the company email (also used to resend it). */
export function useRegister() {
  return useAction(authService.register)
}
