"use client"

import { useState } from "react"

import { CheckEmailNotice } from "./check-email-notice"
import { RegisterForm } from "./register-form"

type Submission = { email: string; departmentId: string }

/** Step 1 of the journey: pick department + company email, then wait for the verification link. */
export function RegisterView() {
  const [submission, setSubmission] = useState<Submission | null>(null)

  if (submission) {
    return (
      <CheckEmailNotice
        email={submission.email}
        departmentId={submission.departmentId}
        onChangeEmail={() => setSubmission(null)}
      />
    )
  }

  return <RegisterForm onSuccess={setSubmission} />
}
