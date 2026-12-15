"use client"

import { useEffect, useMemo } from "react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRightIcon, LockIcon } from "lucide-react"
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

import { FormAlert } from "./form-alert"
import { RadarCard, RadarCardTitle } from "./radar-auth-layout"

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
    <RadarCard
      activeStep={1}
      footer={
        <span>
          {t("haveAccount")}{" "}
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

          <Field data-invalid={!!errors.department_id}>
            <FieldLabel htmlFor="department" className="font-bold">
              {t("departmentLabel")}
            </FieldLabel>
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
                    className="w-full rounded-xl border-[1.5px] border-(--radar-field-border) bg-(--radar-field) ps-4 pe-4 text-[15px] text-foreground focus-visible:border-(--radar-red) focus-visible:ring-4 focus-visible:ring-(--radar-red)/20 data-[size=default]:h-[50px] dark:bg-(--radar-field) dark:hover:bg-(--radar-field)"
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
            <FieldLabel htmlFor="email" className="font-bold">
              {t("emailLabel")}
            </FieldLabel>
            <div
              dir="ltr"
              className="flex items-stretch overflow-hidden rounded-xl border-[1.5px] border-(--radar-field-border) bg-(--radar-field) transition-[border-color,box-shadow] focus-within:border-(--radar-red) focus-within:ring-4 focus-within:ring-(--radar-red)/20 has-[[aria-invalid=true]]:border-destructive"
            >
              <Input
                className="h-[50px] rounded-none border-0 bg-transparent px-4 text-[15px] text-foreground focus-visible:ring-0 aria-invalid:ring-0 md:text-[15px] dark:bg-transparent"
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
              <span className="flex items-center border-s border-border bg-(--radar-chip) px-4 font-(family-name:--font-display) text-[15px] font-semibold whitespace-nowrap text-(--radar-chip-foreground)">
                {COMPANY_EMAIL_DOMAIN}
              </span>
            </div>
            <FieldError errors={[errors.username]} />
            <FieldDescription className="flex items-center gap-1.5 text-[13px]">
              <LockIcon aria-hidden className="size-[15px] shrink-0" />
              {t("emailHint", { domain: ltr(COMPANY_EMAIL_DOMAIN) })}
            </FieldDescription>
          </Field>

          <Button
            type="submit"
            size="lg"
            disabled={registration.isPending}
            className="h-[54px] gap-2.5 rounded-xl bg-(--radar-red) text-base font-bold text-white hover:bg-(--radar-red-hover)"
          >
            {registration.isPending ? t("submitting") : t("submit")}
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
