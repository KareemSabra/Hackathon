"use client"

import { useState } from "react"
import { MailCheckIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { useErrorMessage } from "@/hooks/use-error-message"

import { VERIFICATION_LINK_TTL_HOURS } from "../constants"
import { useRegister } from "../hooks/use-register"

import { AuthCard } from "./auth-card"
import { FormAlert } from "./form-alert"
import { richText } from "./rich-text"

type CheckEmailNoticeProps = {
  email: string
  departmentId: string
  onChangeEmail: () => void
}

export function CheckEmailNotice({
  email,
  departmentId,
  onChangeEmail,
}: CheckEmailNoticeProps) {
  const t = useTranslations("auth.checkEmail")
  const errorMessage = useErrorMessage()
  const resend = useRegister()
  const [resent, setResent] = useState(false)

  async function handleResend() {
    setResent(false)
    const response = await resend.run({ department_id: departmentId, email })
    if (response) setResent(true)
  }

  return (
    <AuthCard
      title={t("title")}
      description={t.rich("description", {
        email,
        hours: VERIFICATION_LINK_TTL_HOURS,
        ...richText,
      })}
    >
      <div className="flex flex-col gap-4">
        <div className="flex justify-center py-2">
          <MailCheckIcon className="size-10 text-muted-foreground" />
        </div>

        {resend.error ? <FormAlert>{errorMessage(resend.error)}</FormAlert> : null}
        {resent ? (
          <p role="status" className="text-center text-sm text-muted-foreground">
            {t("resent")}
          </p>
        ) : null}

        <Button
          variant="outline"
          size="lg"
          onClick={handleResend}
          disabled={resend.isPending}
        >
          {resend.isPending ? t("resending") : t("resend")}
        </Button>
        <Button variant="ghost" onClick={onChangeEmail}>
          {t("changeEmail")}
        </Button>
      </div>
    </AuthCard>
  )
}
