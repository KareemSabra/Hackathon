"use client"

import { useEffect, useMemo } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { Controller, useForm, type Resolver } from "react-hook-form"

import { InlineAlert } from "@/components/inline-alert"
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
import { useAuthSession } from "@/features/auth"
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
  onSaved: () => void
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
  "password",
  "gender",
  "is_super_admin",
  "department_id",
]

type UserFormProps = {
  user: User | null
  onCancel: () => void
  onSaved: () => void
}

function UserForm({ user, onCancel, onSaved }: UserFormProps) {
  const t = useTranslations("users.form")
  const tGender = useTranslations("users.gender")
  const tValidation = useTranslations("users.validation")
  const errorMessage = useErrorMessage()
  const isEdit = !!user
  const { session } = useAuthSession()
  const isSelf = !!user && user.id === session?.user.id

  const schema = useMemo(
    () => createUserSchema(tValidation, isEdit ? "edit" : "create"),
    [tValidation, isEdit]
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
    formState: { errors, dirtyFields },
  } = useForm<UserFormValues>({
    resolver: zodResolver(schema) as unknown as Resolver<UserFormValues>,
    defaultValues: {
      full_name: user?.full_name ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      password: "",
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

  const onSubmit = handleSubmit(async (values) => {
    const common = {
      full_name: values.full_name,
      email: values.email,
      department_id: values.department_id || null,
    }

    if (isEdit) {
      // Empty optional fields are left out so they keep their current value.
      const payload: UpdateUserPayload = {
        ...common,
        ...(values.phone ? { phone: values.phone } : {}),
        ...(values.password ? { password: values.password } : {}),
        ...(values.gender ? { gender: values.gender } : {}),
        // Only sent when toggled, so a user's other (non super admin) role is kept otherwise.
        ...(dirtyFields.is_super_admin
          ? { is_super_admin: values.is_super_admin }
          : {}),
      }

      if (await updateUser.run(user.id, payload)) onSaved()
      return
    }

    const payload: CreateUserPayload = {
      ...common,
      phone: values.phone,
      password: values.password,
      gender: values.gender as Gender,
      is_super_admin: values.is_super_admin,
      is_active: values.is_active,
    }

    if (await createUser.run(payload)) onSaved()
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
            <Input
              id="user-email"
              type="email"
              dir="ltr"
              className={cn(inputClassName, "text-start")}
              autoComplete="off"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
            <FieldError errors={[errors.email]} />
          </Field>

          <Field data-invalid={!!errors.phone}>
            <FieldLabel htmlFor="user-phone">{t("phone")}</FieldLabel>
            <Input
              id="user-phone"
              type="tel"
              dir="ltr"
              className={cn(inputClassName, "text-start")}
              placeholder="+201234567890"
              aria-invalid={!!errors.phone}
              {...register("phone")}
            />
            <FieldError errors={[errors.phone]} />
          </Field>

          <Field data-invalid={!!errors.password}>
            <FieldLabel htmlFor="user-password">{t("password")}</FieldLabel>
            <Input className={inputClassName}
              id="user-password"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            {isEdit ? (
              <FieldDescription>{t("passwordKeep")}</FieldDescription>
            ) : null}
            <FieldError errors={[errors.password]} />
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
                  emptyLabel={t("noDepartment")}
                  placeholder={
                    departments.isLoading ? t("loading") : t("noDepartment")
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
