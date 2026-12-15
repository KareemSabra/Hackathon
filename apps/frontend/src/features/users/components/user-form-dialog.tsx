"use client"

import { useEffect, useMemo } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { Controller, useForm, type Resolver } from "react-hook-form"

import { InlineAlert } from "@/components/inline-alert"
import {
  EGYPT_COUNTRY_CODE,
  EgyptPhoneInput,
} from "@/components/egypt-phone-input"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import {
  COMPANY_EMAIL_DOMAIN,
  CompanyEmailInput,
  stripEmailDomain,
  useAuthSession,
} from "@/features/auth"
import { useErrorMessage } from "@/hooks/use-error-message"
import { cn } from "@/lib/utils"
import {
  inputClassName,
  outlineButtonClassName,
  primaryButtonClassName,
} from "@/lib/radar-styles"

import { useCreateUser, useUpdateUser } from "../hooks/use-user-actions"
import { useDepartmentOptions } from "../hooks/use-user-options"
import type {
  CreateUserPayload,
  Gender,
  UpdateUserPayload,
  User,
} from "../types"
import { createUserSchema, type UserFormValues } from "../types/schemas"

import { OptionSelect } from "./option-select"

type UserFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The user to edit, or `null` to create a new one. */
  user: User | null
  onSaved: (result: { invitationSent?: boolean }) => void
}

export function UserFormDialog({
  open,
  onOpenChange,
  user,
  onSaved,
}: UserFormDialogProps) {
  const t = useTranslations("users.form")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{user ? t("editTitle") : t("createTitle")}</DialogTitle>
          <DialogDescription>
            {user ? t("editDescription") : t("createDescription")}
          </DialogDescription>
        </DialogHeader>
        {/* Keyed so the form resets to the selected user each time it opens. */}
        {open ? (
          <UserForm
            key={user?.id ?? "new"}
            user={user}
            onCancel={() => onOpenChange(false)}
            onSaved={onSaved}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

const FIELDS: (keyof UserFormValues)[] = [
  "full_name",
  "email",
  "phone",
  "gender",
  "is_super_admin",
  "department_id",
]

type UserFormProps = {
  user: User | null
  onCancel: () => void
  onSaved: (result: { invitationSent?: boolean }) => void
}

function UserForm({ user, onCancel, onSaved }: UserFormProps) {
  const t = useTranslations("users.form")
  const tGender = useTranslations("users.gender")
  const tValidation = useTranslations("users.validation")
  const errorMessage = useErrorMessage()
  const isEdit = !!user
  const { session } = useAuthSession()
  const isSelf = !!user && user.id === session?.user.id

  // New users always get a company email; existing users keep the fixed domain only if they already use it.
  const companyEmail =
    !user || user.email.toLowerCase().endsWith(COMPANY_EMAIL_DOMAIN)

  // Same for the phone: a fixed +20, unless an existing number has another country code.
  const egyptPhone = !user?.phone || user.phone.startsWith(EGYPT_COUNTRY_CODE)

  const schema = useMemo(
    () =>
      createUserSchema(tValidation, isEdit ? "edit" : "create", {
        companyEmail,
        egyptPhone,
      }),
    [tValidation, isEdit, companyEmail, egyptPhone]
  )
  const createUser = useCreateUser()
  const updateUser = useUpdateUser()
  const { isPending, error } = isEdit ? updateUser : createUser

  const departments = useDepartmentOptions()

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, dirtyFields },
  } = useForm<UserFormValues>({
    resolver: zodResolver(schema) as unknown as Resolver<UserFormValues>,
    defaultValues: {
      full_name: user?.full_name ?? "",
      email: user
        ? companyEmail
          ? user.email.slice(0, -COMPANY_EMAIL_DOMAIN.length)
          : user.email
        : "",
      phone:
        user?.phone && egyptPhone
          ? user.phone.slice(EGYPT_COUNTRY_CODE.length)
          : (user?.phone ?? ""),
      gender: (user?.gender?.id as Gender | undefined) ?? "",
      is_super_admin: user?.role?.has_full_access ?? false,
      department_id: user?.department?.id ?? "",
      is_active: user?.is_active ?? true,
    },
  })

  // Show the backend's field errors (e.g. "email already taken") under their inputs.
  useEffect(() => {
    if (!error) return

    for (const fieldError of error.fieldErrors) {
      const field = fieldError.field as keyof UserFormValues
      if (FIELDS.includes(field)) setError(field, { message: fieldError.message })
    }
  }, [error, setError])

  const hasFieldErrors = (error?.fieldErrors.length ?? 0) > 0

  // Keep the current department selectable even if the list fails to load.
  const departmentOptions = useMemo(() => {
    const current = user?.department
    return current &&
      !departments.options.some((option) => option.value === current.id)
      ? [{ value: current.id, label: current.name }, ...departments.options]
      : departments.options
  }, [departments.options, user])

  const genderOptions = [
    { value: "male", label: tGender("male") },
    { value: "female", label: tGender("female") },
  ]

  const toFullPhone = (phone: string) =>
    egyptPhone ? `${EGYPT_COUNTRY_CODE}${phone}` : phone

  const onSubmit = handleSubmit(async (values) => {
    const common = {
      full_name: values.full_name,
      email: companyEmail
        ? `${values.email.toLowerCase()}${COMPANY_EMAIL_DOMAIN}`
        : values.email,
      department_id: values.department_id || null,
    }

    if (isEdit) {
      // Empty optional fields are left out so they keep their current value.
      const payload: UpdateUserPayload = {
        ...common,
        ...(values.phone ? { phone: toFullPhone(values.phone) } : {}),
        ...(values.gender ? { gender: values.gender } : {}),
        // Only sent when toggled, so a user's other (non super admin) role is kept otherwise.
        ...(dirtyFields.is_super_admin
          ? { is_super_admin: values.is_super_admin }
          : {}),
      }

      if (await updateUser.run(user.id, payload)) onSaved({})
      return
    }

    const payload: CreateUserPayload = {
      ...common,
      phone: toFullPhone(values.phone),
      gender: values.gender as Gender,
      is_super_admin: values.is_super_admin,
      is_active: values.is_active,
    }

    const created = await createUser.run(payload)
    if (created) onSaved({ invitationSent: created.invitation_sent })
  })

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup>
        {error && !hasFieldErrors ? (
          <InlineAlert>{errorMessage(error)}</InlineAlert>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={!!errors.full_name}>
            <FieldLabel htmlFor="user-full-name">{t("fullName")}</FieldLabel>
            <Input className={inputClassName}
              id="user-full-name"
              autoFocus
              aria-invalid={!!errors.full_name}
              {...register("full_name")}
            />
            <FieldError errors={[errors.full_name]} />
          </Field>

          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="user-email">{t("email")}</FieldLabel>
            {companyEmail ? (
              <CompanyEmailInput
                id="user-email"
                className="h-[41px] px-3.5 text-sm md:text-sm"
                autoComplete="off"
                aria-invalid={!!errors.email}
                {...register("email", {
                  // Pasting a full email keeps only the part before the fixed domain.
                  onChange: (event) => {
                    const local = stripEmailDomain(event.target.value)
                    if (local !== null) setValue("email", local, { shouldValidate: true })
                  },
                })}
              />
            ) : (
              <Input
                id="user-email"
                type="email"
                dir="ltr"
                className={cn(inputClassName, "text-start")}
                autoComplete="off"
                aria-invalid={!!errors.email}
                {...register("email")}
              />
            )}
            <FieldError errors={[errors.email]} />
          </Field>

          <Field data-invalid={!!errors.phone}>
            <FieldLabel htmlFor="user-phone">{t("phone")}</FieldLabel>
            {egyptPhone ? (
              <EgyptPhoneInput
                id="user-phone"
                placeholder="1012345678"
                aria-invalid={!!errors.phone}
                {...register("phone")}
              />
            ) : (
              <Input
                id="user-phone"
                type="tel"
                dir="ltr"
                className={cn(inputClassName, "text-start")}
                placeholder="+201234567890"
                aria-invalid={!!errors.phone}
                {...register("phone")}
              />
            )}
            <FieldError errors={[errors.phone]} />
          </Field>

          <Field data-invalid={!!errors.gender}>
            <FieldLabel htmlFor="user-gender">{t("gender")}</FieldLabel>
            <Controller
              name="gender"
              control={control}
              render={({ field }) => (
                <OptionSelect
                  id="user-gender"
                  name={field.name}
                  value={field.value}
                  onChange={field.onChange}
                  options={genderOptions}
                  placeholder={t("genderPlaceholder")}
                  invalid={!!errors.gender}
                />
              )}
            />
            <FieldError errors={[errors.gender]} />
          </Field>

          <Field data-invalid={!!errors.department_id}>
            <FieldLabel htmlFor="user-department">{t("department")}</FieldLabel>
            <Controller
              name="department_id"
              control={control}
              render={({ field }) => (
                <OptionSelect
                  id="user-department"
                  name={field.name}
                  value={field.value}
                  onChange={field.onChange}
                  options={departmentOptions}
                  placeholder={
                    departments.isLoading ? t("loading") : t("departmentPlaceholder")
                  }
                  invalid={!!errors.department_id}
                />
              )}
            />
            {departments.error ? (
              <FieldDescription>{t("departmentsLoadError")}</FieldDescription>
            ) : null}
            <FieldError errors={[errors.department_id]} />
          </Field>
        </div>

        <Field orientation="horizontal" data-invalid={!!errors.is_super_admin}>
          <Controller
            name="is_super_admin"
            control={control}
            render={({ field }) => (
              <Switch
                id="user-super-admin"
                name={field.name}
                checked={field.value}
                onCheckedChange={field.onChange}
                // Admins cannot remove their own super admin access.
                disabled={isSelf}
                aria-invalid={!!errors.is_super_admin}
              />
            )}
          />
          <div className="flex flex-col gap-0.5">
            <FieldLabel htmlFor="user-super-admin">{t("superAdmin")}</FieldLabel>
            <FieldDescription>
              {isSelf ? t("superAdminSelf") : t("superAdminDescription")}
            </FieldDescription>
            <FieldError errors={[errors.is_super_admin]} />
          </div>
        </Field>

        {/* The update endpoint ignores is_active: status is changed with activate / deactivate. */}
        {!isEdit ? (
          <Field orientation="horizontal">
            <Controller
              name="is_active"
              control={control}
              render={({ field }) => (
                <Switch
                  id="user-active"
                  name={field.name}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <div className="flex flex-col gap-0.5">
              <FieldLabel htmlFor="user-active">{t("activate")}</FieldLabel>
              <FieldDescription>{t("activateDescription")}</FieldDescription>
            </div>
          </Field>
        ) : null}
      </FieldGroup>

      <DialogFooter className="mt-6">
        <Button type="button" variant="outline" className={outlineButtonClassName} onClick={onCancel}>
          {t("cancel")}
        </Button>
        <Button type="submit" className={primaryButtonClassName} disabled={isPending}>
          {isPending ? t("saving") : isEdit ? t("save") : t("create")}
        </Button>
      </DialogFooter>
    </form>
  )
}
