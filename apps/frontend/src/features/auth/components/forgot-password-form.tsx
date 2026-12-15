"use client"

import { useEffect, useMemo } from "react"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRightIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { useErrorMessage } from "@/hooks/use-error-message"

import { COMPANY_EMAIL_DOMAIN } from "../constants"
import { useForgotPassword } from "../hooks/use-forgot-password"
import {
  createForgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "../types/schemas"

import { CompanyEmailInput, stripEmailDomain } from "./company-email-input"
import { FormAlert } from "./form-alert"
import {
  RadarCard,
  RadarCardTitle,
  radarSubmitClassName,
} from "./radar-auth-layout"

type ForgotPasswordFormProps = {
  onSuccess: (email: string) => void
}

/** Step 1 of the reset: the company email that receives the reset link. */
export function ForgotPasswordForm({ onSuccess }: ForgotPasswordFormProps) {
  const t = useTranslations("auth.forgotPassword")
  const tValidation = useTranslations("auth.validation")
  const errorMessage = useErrorMessage()
  const request = useForgotPassword()
  const schema = useMemo(
    () => createForgotPasswordSchema(tValidation),
    [tValidation]
  )

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { username: "" },
  })

  // Surface the backend validation message next to the email field
  const { error } = request
  useEffect(() => {
    const emailError = error?.fieldErrors.find(
      (fieldError) => fieldError.field === "email"
    )

    if (emailError) setError("username", { message: emailError.message })
  }, [error, setError])

  const onSubmit = handleSubmit(async (values) => {
    const response = await request.run({
      email: `${values.username.toLowerCase()}${COMPANY_EMAIL_DOMAIN}`,
    })

    if (response) onSuccess(response.email)
  })

  const hasFieldErrors = (error?.fieldErrors.length ?? 0) > 0

  return (
    <RadarCard
      activeStep={1}
      flow="resetPassword"
      footer={
        <span>
          {t("remembered")}{" "}
          <Link
            href="/login"
            className="font-bold text-(--radar-heading) underline underline-offset-3"
          >
            {t("login")}
          </Link>
        </span>
      }
    >
      <form onSubmit={onSubmit} noValidate>
        <FieldGroup>
          <div className="flex flex-col gap-2">
            <RadarCardTitle>{t("title")}</RadarCardTitle>
            <p className="text-[15px] leading-[1.55] text-muted-foreground">
              {t("description")}
            </p>
          </div>

          {error && !hasFieldErrors ? (
            <FormAlert>{errorMessage(error)}</FormAlert>
          ) : null}

          <Field data-invalid={!!errors.username}>
            <FieldLabel htmlFor="email" className="font-bold">
              {t("emailLabel")}
            </FieldLabel>
            <CompanyEmailInput
              id="email"
              autoFocus
              placeholder={t("emailPlaceholder")}
              aria-invalid={!!errors.username}
              {...register("username", {
                onChange: (event) => {
                  const username = stripEmailDomain(event.target.value)

                  if (username !== null) {
                    setValue("username", username, { shouldValidate: true })
                  }
                },
              })}
            />
            <FieldError errors={[errors.username]} />
          </Field>

          <Button
            type="submit"
            size="lg"
            disabled={request.isPending}
            className={radarSubmitClassName}
          >
            {request.isPending ? t("submitting") : t("submit")}
            <ArrowRightIcon
              aria-hidden
              className="size-[18px] rtl:-scale-x-100"
            />
          </Button>
        </FieldGroup>
      </form>
    </RadarCard>
  )
}
