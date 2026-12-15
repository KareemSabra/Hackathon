"use client"

import { useMemo } from "react"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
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

import { AuthCard } from "./auth-card"
import { FormAlert } from "./form-alert"

export function LoginForm() {
  const t = useTranslations("auth.login")
  const tValidation = useTranslations("auth.validation")
  const errorMessage = useErrorMessage()
  const { submit, isPending, error } = useLogin()
  const schema = useMemo(() => createLoginSchema(tValidation), [tValidation])

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { identifier: "", password: "" },
  })

  return (
    <AuthCard
      title={t("title")}
      description={t("description")}
      footer={
        <span>
          {t("firstTime")}{" "}
          <Link
            href="/register"
            className="font-medium text-foreground underline"
          >
            {t("getAccess")}
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit((values) => submit(values))} noValidate>
        <FieldGroup>
          {error ? <FormAlert>{errorMessage(error)}</FormAlert> : null}

          <Field data-invalid={!!errors.identifier}>
            <FieldLabel htmlFor="identifier">{t("emailLabel")}</FieldLabel>
            <Input
              id="identifier"
              type="email"
              dir="ltr"
              className="text-start"
              autoComplete="username"
              placeholder={t("emailPlaceholder")}
              aria-invalid={!!errors.identifier}
              {...register("identifier")}
            />
            <FieldError errors={[errors.identifier]} />
          </Field>

          <Field data-invalid={!!errors.password}>
            <FieldLabel htmlFor="password">{t("passwordLabel")}</FieldLabel>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            <FieldError errors={[errors.password]} />
          </Field>

          <Button type="submit" size="lg" disabled={isPending}>
            {isPending ? t("submitting") : t("submit")}
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  )
}
