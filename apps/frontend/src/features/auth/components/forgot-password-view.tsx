"use client"

import { useState } from "react"

import { ForgotPasswordForm } from "./forgot-password-form"
import { RadarAuthLayout } from "./radar-auth-layout"
import { ResetEmailNotice } from "./reset-email-notice"

/** Step 1 of the reset: enter the company email, then wait for the reset link. */
export function ForgotPasswordView() {
  const [email, setEmail] = useState<string | null>(null)

  return (
    <RadarAuthLayout>
      {email ? (
        <ResetEmailNotice email={email} onChangeEmail={() => setEmail(null)} />
      ) : (
        <ForgotPasswordForm onSuccess={setEmail} />
      )}
    </RadarAuthLayout>
  )
}
