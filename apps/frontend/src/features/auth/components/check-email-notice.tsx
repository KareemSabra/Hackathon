"use client"

import { useState } from "react"
import Link from "next/link"
import { CheckIcon, MailIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { useErrorMessage } from "@/hooks/use-error-message"

import { VERIFICATION_LINK_TTL_HOURS } from "../constants"
import { useRegister } from "../hooks/use-register"

import { FormAlert } from "./form-alert"
import { RadarCard, RadarCardTitle } from "./radar-auth-layout"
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
  const tRegister = useTranslations("auth.register")
  const errorMessage = useErrorMessage()
  const resend = useRegister()
  const [resent, setResent] = useState(false)

  async function handleResend() {
    setResent(false)
    const response = await resend.run({ department_id: departmentId, email })
    if (response) setResent(true)
  }

  return (
    <RadarCard
      activeStep={2}
      footer={
        <span>
          {tRegister("haveAccount")}{" "}
          <Link
            href="/login"
            className="font-bold text-(--radar-heading) underline underline-offset-3"
          >
            {tRegister("login")}
          </Link>
        </span>
      }
    >
      <div className="flex flex-col items-center gap-3.5 py-2 text-center">
        <span className="relative flex size-[72px] items-center justify-center rounded-full bg-(--radar-chip)">
          <MailIcon
            aria-hidden
            strokeWidth={1.8}
            className="size-8 text-(--radar-heading)"
          />
          <span className="absolute -end-0.5 bottom-0.5 flex size-6 items-center justify-center rounded-full border-[3px] border-(--radar-card) bg-(--radar-red)">
            <CheckIcon
              aria-hidden
              strokeWidth={3.5}
              className="size-3 text-white"
            />
          </span>
        </span>

        <RadarCardTitle>{t("title")}</RadarCardTitle>
        <p className="text-[15px] leading-[1.55] text-muted-foreground">
          {t.rich("description", {
            email,
            hours: VERIFICATION_LINK_TTL_HOURS,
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
