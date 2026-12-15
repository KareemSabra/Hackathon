"use client"

import { useMemo } from "react"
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
import { Input } from "@/components/ui/input"
import { useErrorMessage } from "@/hooks/use-error-message"

import { useLogin } from "../hooks/use-login"
import { createLoginSchema, type LoginFormValues } from "../types/schemas"

import { CompanyEmailInput, stripEmailDomain } from "./company-email-input"
import { FormAlert } from "./form-alert"
import {
  RadarAuthLayout,
  RadarCard,
  RadarCardTitle,
  radarFieldClassName,
  radarSubmitClassName,
} from "./radar-auth-layout"

export function LoginForm() {
  const t = useTranslations("auth.login")
  const tValidation = useTranslations("auth.validation")
  const errorMessage = useErrorMessage()
  const { submit, isPending, error } = useLogin()
  const schema = useMemo(() => createLoginSchema(tValidation), [tValidation])

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { username: "", password: "" },
  })

  return (
    <RadarAuthLayout>
      <RadarCard
        footer={
          <span>
            {t("firstTime")}{" "}
            <Link
              href="/register"
              className="font-bold text-(--radar-heading) underline underline-offset-3"
            >
              {t("getAccess")}
            </Link>
          </span>
        }
      >
        <form onSubmit={handleSubmit((values) => submit(values))} noValidate>
          <FieldGroup>
            <div className="flex flex-col gap-2">
              <RadarCardTitle>{t("title")}</RadarCardTitle>
              <p className="text-[15px] leading-[1.55] text-muted-foreground">
                {t("description")}
              </p>
            </div>

            {error ? <FormAlert>{errorMessage(error)}</FormAlert> : null}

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

            <Field data-invalid={!!errors.password}>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel htmlFor="password" className="font-bold">
                  {t("passwordLabel")}
                </FieldLabel>
                <Link
                  href="/forgot-password"
                  className="text-sm font-semibold text-(--radar-heading) underline-offset-3 hover:underline"
                >
                  {t("forgotPassword")}
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                className={radarFieldClassName}
                aria-invalid={!!errors.password}
                {...register("password")}
              />
              <FieldError errors={[errors.password]} />
            </Field>

            <Button
              type="submit"
              size="lg"
              disabled={isPending}
              className={radarSubmitClassName}
            >
              {isPending ? t("submitting") : t("submit")}
              <ArrowRightIcon
                aria-hidden
                className="size-[18px] rtl:-scale-x-100"
              />
            </Button>
          </FieldGroup>
        </form>
      </RadarCard>
    </RadarAuthLayout>
  )
}
