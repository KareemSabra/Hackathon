"use client"

import { useEffect, useMemo } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { Controller, useForm } from "react-hook-form"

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useErrorMessage } from "@/hooks/use-error-message"

import { useSaveDepartment } from "../hooks/use-department-actions"
import { useHeadCandidates } from "../hooks/use-head-candidates"
import type { Department } from "../types"
import {
  createDepartmentSchema,
  type DepartmentFormValues,
} from "../types/schemas"

import { InlineAlert } from "@/components/inline-alert"
import { cn } from "@/lib/utils"
import {
  inputClassName,
  outlineButtonClassName,
  primaryButtonClassName,
  selectPopupClassName,
  selectTriggerClassName,
} from "@/lib/radar-styles"

const NO_HEAD = "__none__"

type DepartmentFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The department to edit, or `null` to create a new one. */
  department: Department | null
  onSaved: (department: Department) => void
}

export function DepartmentFormDialog({
  open,
  onOpenChange,
  department,
  onSaved,
}: DepartmentFormDialogProps) {
  const t = useTranslations("departments.form")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {department ? t("editTitle") : t("createTitle")}
          </DialogTitle>
          <DialogDescription>
            {department ? t("editDescription") : t("createDescription")}
          </DialogDescription>
        </DialogHeader>
        {/* Keyed so the form resets to the selected department each time it opens. */}
        {open ? (
          <DepartmentForm
            key={department?.id ?? "new"}
            department={department}
            onCancel={() => onOpenChange(false)}
            onSaved={onSaved}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

type DepartmentFormProps = {
  department: Department | null
  onCancel: () => void
  onSaved: (department: Department) => void
}

function DepartmentForm({ department, onCancel, onSaved }: DepartmentFormProps) {
  const t = useTranslations("departments.form")
  const tValidation = useTranslations("departments.validation")
  const errorMessage = useErrorMessage()
  const schema = useMemo(() => createDepartmentSchema(tValidation), [tValidation])
  const { run, isPending, error } = useSaveDepartment()
  const heads = useHeadCandidates(true)

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<DepartmentFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: department?.name ?? "",
      head_id: department?.head_id ?? "",
      is_active: department?.is_active ?? true,
    },
  })

  // Show the backend's field errors (e.g. "name already taken") under their inputs.
  useEffect(() => {
    if (!error) return

    for (const fieldError of error.fieldErrors) {
      if (fieldError.field === "name" || fieldError.field === "head_id") {
        setError(fieldError.field, { message: fieldError.message })
      }
    }
  }, [error, setError])

  const hasFieldErrors = (error?.fieldErrors.length ?? 0) > 0

  // The current head stays selectable even if the users list cannot be loaded.
  const headItems = useMemo(() => {
    const items = heads.candidates.map((user) => ({
      value: user.id,
      label: user.full_name,
    }))

    if (department?.head && !items.some((item) => item.value === department.head!.id)) {
      items.unshift({ value: department.head.id, label: department.head.full_name })
    }

    return [{ value: NO_HEAD, label: t("noHead") }, ...items]
  }, [heads.candidates, department, t])

  const onSubmit = handleSubmit(async (values) => {
    const response = await run(
      {
        name: values.name,
        head_id: values.head_id || null,
        is_active: values.is_active,
      },
      department?.id
    )

    if (response) onSaved(response)
  })

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup>
        {error && !hasFieldErrors ? (
          <InlineAlert>{errorMessage(error)}</InlineAlert>
        ) : null}

        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="department-name">{t("nameLabel")}</FieldLabel>
          <Input className={inputClassName}
            id="department-name"
            autoFocus
            placeholder={t("namePlaceholder")}
            aria-invalid={!!errors.name}
            {...register("name")}
          />
          <FieldError errors={[errors.name]} />
        </Field>

        <Field data-invalid={!!errors.head_id}>
          <FieldLabel htmlFor="department-head">{t("headLabel")}</FieldLabel>
          <Controller
            name="head_id"
            control={control}
            render={({ field }) => (
              <Select
                name={field.name}
                value={field.value || NO_HEAD}
                onValueChange={(value) =>
                  field.onChange(!value || value === NO_HEAD ? "" : value)
                }
                items={headItems}
                disabled={heads.isLoading && !department?.head}
              >
                <SelectTrigger
                  id="department-head"
                  className={cn(selectTriggerClassName, "w-full")}
                  aria-invalid={!!errors.head_id}
                >
                  <SelectValue
                    placeholder={heads.isLoading ? t("headLoading") : t("noHead")}
                  />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false} className={selectPopupClassName}>
                  {headItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {heads.error ? (
            <FieldDescription>{t("headLoadError")}</FieldDescription>
          ) : null}
          <FieldError errors={[errors.head_id]} />
        </Field>

        <Field orientation="horizontal">
          <input
            id="department-active"
            type="checkbox"
            className="size-4 accent-primary"
            {...register("is_active")}
          />
          <FieldLabel htmlFor="department-active">{t("activeLabel")}</FieldLabel>
        </Field>
      </FieldGroup>

      <DialogFooter className="mt-6">
        <Button type="button" variant="outline" className={outlineButtonClassName} onClick={onCancel}>
          {t("cancel")}
        </Button>
        <Button type="submit" className={primaryButtonClassName} disabled={isPending}>
          {isPending ? t("saving") : department ? t("save") : t("create")}
        </Button>
      </DialogFooter>
    </form>
  )
}
