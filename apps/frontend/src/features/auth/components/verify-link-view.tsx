"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"

import { buttonVariants } from "@/components/ui/button"
import { useErrorMessage } from "@/hooks/use-error-message"
import { cn } from "@/lib/utils"

import { useVerifyLink } from "../hooks/use-verify-link"
import { authService } from "../services/auth-service"

import { AuthCard } from "./auth-card"
import { richText } from "./rich-text"
import { SetPasswordForm } from "./set-password-form"

/** Step 2 of the journey: the verification link redirects here to create the password. */
export function VerifyLinkView({ token }: { token?: string }) {
  const t = useTranslations("auth.verify")
  const errorMessage = useErrorMessage()
  const verification = useVerifyLink(token, authService.verifyLink)

  if (verification.status === "loading") {
    return (
      <AuthCard
        title={t("loadingTitle")}
        description={t("loadingDescription")}
      >
        <div className="h-9 animate-pulse rounded-lg bg-muted" />
      </AuthCard>
    )
  }

  if (verification.status === "invalid") {
    return (
      <AuthCard
        title={t("invalidTitle")}
        description={
          verification.missingToken
            ? t("missingToken")
            : errorMessage(verification.error)
        }
        footer={
          <Link href="/login" className="font-medium text-foreground underline">
            {t("goToLogin")}
          </Link>
        }
      >
        <Link
          href="/register"
          className={cn(buttonVariants({ size: "lg" }), "w-full")}
        >
          {t("signUpAgain")}
        </Link>
      </AuthCard>
    )
  }

  const { email, department } = verification.data

  return (
    <AuthCard
      title={t("title")}
      description={
        department
          ? t.rich("descriptionWithDepartment", {
              email,
              department: department.name,
              ...richText,
            })
          : t.rich("description", { email, ...richText })
      }
    >
      <SetPasswordForm token={token as string} />
    </AuthCard>
  )
}
