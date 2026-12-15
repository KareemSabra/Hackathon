"use client"

import { useState } from "react"
import Link from "next/link"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { useErrorMessage } from "@/hooks/use-error-message"

import { RESET_PASSWORD_LINK_TTL_MINUTES } from "../constants"
import { useForgotPassword } from "../hooks/use-forgot-password"

import { FormAlert } from "./form-alert"
import { MailSentBadge } from "./mail-sent-badge"
import { RadarCard, RadarCardTitle } from "./radar-auth-layout"
import { richText } from "./rich-text"

type ResetEmailNoticeProps = {
  email: string
  onChangeEmail: () => void
}

/** Shown after the reset link was requested; lets the user resend it. */
export function ResetEmailNotice({
  email,
  onChangeEmail,
}: ResetEmailNoticeProps) {
  const t = useTranslations("auth.resetEmail")
  const tForgot = useTranslations("auth.forgotPassword")
  const errorMessage = useErrorMessage()
  const resend = useForgotPassword()
  const [resent, setResent] = useState(false)

  async function handleResend() {
    setResent(false)
    const response = await resend.run({ email })
    if (response) setResent(true)
  }

  return (
    <RadarCard
      activeStep={1}
      flow="resetPassword"
      footer={
        <span>
          {tForgot("remembered")}{" "}
          <Link
            href="/login"
            className="font-bold text-(--radar-heading) underline underline-offset-3"
          >
            {tForgot("login")}
          </Link>
        </span>
      }
    >
      <div className="flex flex-col items-center gap-3.5 py-2 text-center">
        <MailSentBadge />

        <RadarCardTitle>{t("title")}</RadarCardTitle>
        <p className="text-[15px] leading-[1.55] text-muted-foreground">
          {t.rich("description", {
            email,
            minutes: RESET_PASSWORD_LINK_TTL_MINUTES,
            ...richText,
          })}
        </p>

        {resend.error ? (
          <div className="w-full text-start">
            <FormAlert>{errorMessage(resend.error)}</FormAlert>
          </div>
        ) : null}
        {resent ? (
          <p
            role="status"
            className="text-sm font-semibold text-(--radar-heading)"
          >
            {t("resent")}
          </p>
        ) : null}

        <div className="mt-1 flex flex-wrap justify-center gap-2.5">
          <Button
            variant="outline"
            onClick={handleResend}
            disabled={resend.isPending}
            className="h-[46px] rounded-xl border-[1.5px] border-(--radar-heading) bg-transparent px-[18px] text-[15px] font-bold text-(--radar-heading) hover:bg-(--radar-chip) hover:text-(--radar-heading) dark:border-(--radar-heading) dark:bg-transparent dark:hover:bg-(--radar-chip)"
          >
            {resend.isPending ? t("resending") : t("resend")}
          </Button>
          <Button
            variant="ghost"
            onClick={onChangeEmail}
            className="h-[46px] rounded-xl px-[18px] text-[15px] font-semibold underline underline-offset-3"
          >
            {t("changeEmail")}
          </Button>
        </div>
      </div>
    </RadarCard>
  )
}
