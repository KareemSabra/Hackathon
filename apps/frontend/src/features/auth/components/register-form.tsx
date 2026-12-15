"use client"

import { useEffect, useMemo } from "react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useErrorMessage } from "@/hooks/use-error-message"
import { ltr } from "@/lib/bidi"

import { COMPANY_EMAIL_DOMAIN } from "../constants"
import { useDepartments } from "../hooks/use-departments"
import { useRegister } from "../hooks/use-register"
import { createRegisterSchema, type RegisterFormValues } from "../types/schemas"

import { AuthCard } from "./auth-card"
import { FormAlert } from "./form-alert"

type RegisterFormProps = {
  onSuccess: (submission: { email: string; departmentId: string }) => void
}

export function RegisterForm({ onSuccess }: RegisterFormProps) {
  const t = useTranslations("auth.register")
  const tValidation = useTranslations("auth.validation")
  const errorMessage = useErrorMessage()
  const departments = useDepartments()
  const registration = useRegister()
  const schema = useMemo(() => createRegisterSchema(tValidation), [tValidation])

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { department_id: "", username: "" },
  })

  // Surface the backend validation messages next to the matching fields
  const { error } = registration
  useEffect(() => {
    if (!error) return

    for (const fieldError of error.fieldErrors) {
      if (fieldError.field === "department_id") {
        setError("department_id", { message: fieldError.message })
      } else if (fieldError.field === "email") {
        setError("username", { message: fieldError.message })
      }
    }
  }, [error, setError])

  const onSubmit = handleSubmit(async (values) => {
    const email = `${values.username.toLowerCase()}${COMPANY_EMAIL_DOMAIN}`

    const response = await registration.run({
      department_id: values.department_id,
      email,
    })

    if (response) {
      onSuccess({ email: response.email, departmentId: values.department_id })
    }
  })

  const hasFieldErrors = (error?.fieldErrors.length ?? 0) > 0

  return (
    <AuthCard
      title={t("title")}
      description={t("description")}
      footer={
        <span>
          {t("haveAccount")}{" "}
          <Link href="/login" className="font-medium text-foreground underline">
            {t("login")}
          </Link>
        </span>
      }
    >
      <form onSubmit={onSubmit} noValidate>
        <FieldGroup>
          {error && !hasFieldErrors ? <FormAlert>{errorMessage(error)}</FormAlert> : null}

          <Field data-invalid={!!errors.department_id}>
            <FieldLabel htmlFor="department">{t("departmentLabel")}</FieldLabel>
            <Controller
              name="department_id"
              control={control}
              render={({ field }) => (
                <Select
                  name={field.name}
                  value={field.value || null}
                  onValueChange={(value) => field.onChange(value ?? "")}
                  items={departments.departments.map((department) => ({
                    value: department.id,
                    label: department.name,
                  }))}
                  disabled={departments.isLoading || !!departments.error}
                >
                  <SelectTrigger
                    id="department"
                    className="w-full"
                    aria-invalid={!!errors.department_id}
                  >
                    <SelectValue
                      placeholder={
                        departments.isLoading
                          ? t("departmentLoading")
                          : t("departmentPlaceholder")
                      }
                    />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    {departments.departments.map((department) => (
                      <SelectItem key={department.id} value={department.id}>
                        {department.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {departments.error ? (
              <FieldError>
                {errorMessage(departments.error)}{" "}
                <button
                  type="button"
                  onClick={departments.retry}
                  className="font-medium underline"
                >
                  {t("retry")}
                </button>
              </FieldError>
            ) : (
              <FieldError errors={[errors.department_id]} />
            )}
          </Field>

          <Field data-invalid={!!errors.username}>
            <FieldLabel htmlFor="email">{t("emailLabel")}</FieldLabel>
            <div dir="ltr" className="flex items-center gap-2">
              <Input
                id="email"
                type="text"
                inputMode="email"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder={t("emailPlaceholder")}
                aria-invalid={!!errors.username}
                {...register("username", {
                  // Pasting a full email keeps only the part before the fixed domain
                  onChange: (event) => {
                    const value: string = event.target.value

                    if (value.includes("@")) {
                      setValue("username", value.split("@")[0], {
                        shouldValidate: true,
                      })
                    }
                  },
                })}
              />
              <span className="text-sm whitespace-nowrap text-muted-foreground">
                {COMPANY_EMAIL_DOMAIN}
              </span>
            </div>
            <FieldDescription>
              {t("emailHint", { domain: ltr(COMPANY_EMAIL_DOMAIN) })}
            </FieldDescription>
            <FieldError errors={[errors.username]} />
          </Field>

          <Button type="submit" size="lg" disabled={registration.isPending}>
            {registration.isPending ? t("submitting") : t("submit")}
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  )
}
