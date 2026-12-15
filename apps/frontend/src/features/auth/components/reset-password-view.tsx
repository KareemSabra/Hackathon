"use client"

import Link from "next/link"
import { LinkIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { useErrorMessage } from "@/hooks/use-error-message"

import { useVerifyLink } from "../hooks/use-verify-link"
import { authService } from "../services/auth-service"

import {
  RadarAuthLayout,
  RadarCard,
  RadarCardTitle,
  radarSubmitClassName,
} from "./radar-auth-layout"
import { ResetPasswordForm } from "./reset-password-form"
import { richText } from "./rich-text"

/** Step 2 of the reset: the emailed link opens here to choose a new password. */
export function ResetPasswordView({ token }: { token?: string }) {
  const t = useTranslations("auth.resetPassword")
  const errorMessage = useErrorMessage()
  const verification = useVerifyLink(token, authService.verifyResetLink)

  const loginFooter = (
    <Link
      href="/login"
      className="font-bold text-(--radar-heading) underline underline-offset-3"
    >
      {t("goToLogin")}
    </Link>
  )

  return (
    <RadarAuthLayout>
      {verification.status === "loading" ? (
        <RadarCard activeStep={2} flow="resetPassword">
          <div className="flex flex-col gap-2" role="status">
            <RadarCardTitle>{t("loadingTitle")}</RadarCardTitle>
            <p className="text-[15px] leading-[1.55] text-muted-foreground">
              {t("loadingDescription")}
            </p>
          </div>
          <div className="h-[50px] animate-pulse rounded-xl bg-muted" />
        </RadarCard>
      ) : verification.status === "invalid" ? (
        <RadarCard activeStep={2} flow="resetPassword" footer={loginFooter}>
          <div className="flex flex-col items-center gap-3.5 py-2 text-center">
            <span className="flex size-[72px] items-center justify-center rounded-full bg-(--radar-chip)">
              <LinkIcon
                aria-hidden
                strokeWidth={1.8}
                className="size-8 text-(--radar-red)"
              />
            </span>
            <RadarCardTitle>{t("invalidTitle")}</RadarCardTitle>
            <p className="text-[15px] leading-[1.55] text-muted-foreground">
              {verification.missingToken
                ? t("missingToken")
                : errorMessage(verification.error)}
            </p>
          </div>
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href="/forgot-password" />}
            className={radarSubmitClassName}
          >
            {t("requestNewLink")}
          </Button>
        </RadarCard>
      ) : (
        <RadarCard activeStep={2} flow="resetPassword" footer={loginFooter}>
          <div className="flex flex-col gap-2">
            <RadarCardTitle>{t("title")}</RadarCardTitle>
            <p className="text-[15px] leading-[1.55] text-muted-foreground">
              {t.rich("description", {
                email: verification.data.email,
                ...richText,
              })}
            </p>
          </div>
          <ResetPasswordForm token={token as string} />
        </RadarCard>
      )}
    </RadarAuthLayout>
  )
}
