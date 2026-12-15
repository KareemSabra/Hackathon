"use client"

import { useEffect, useMemo } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Check, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { Controller, useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { TableCell, TableRow } from "@/components/ui/table"
import { useErrorMessage } from "@/hooks/use-error-message"
import {
  inputClassName,
  selectPopupClassName,
  selectTriggerClassName,
} from "@/lib/radar-styles"
import { cn } from "@/lib/utils"

import { useSaveDepartment } from "../hooks/use-department-actions"
import { useHeadCandidates } from "../hooks/use-head-candidates"
import type { Department } from "../types"
import {
  createDepartmentSchema,
  type DepartmentFormValues,
} from "../types/schemas"

type DepartmentRowEditorProps = {
  department: Department
  createdAt: string
  onCancel: () => void
  onSaved: (department: Department) => void
}

/** Edits a department in place: the row turns into inputs with save / cancel. */
export function DepartmentRowEditor({
  department,
  createdAt,
  onCancel,
  onSaved,
}: DepartmentRowEditorProps) {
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
      name: department.name,
      head_ids: department.heads.map((head) => head.id),
    },
  })

  useEffect(() => {
    for (const fieldError of error?.fieldErrors ?? []) {
      if (fieldError.field === "name" || fieldError.field === "head_ids") {
        setError(fieldError.field, { message: fieldError.message })
      }
    }
  }, [error, setError])

  // The current heads stay selectable even if the users list cannot be loaded.
  const headItems = useMemo(() => {
    const items = heads.candidates.map((user) => ({ value: user.id, label: user.full_name }))

    for (const head of department.heads) {
      if (!items.some((item) => item.value === head.id)) {
        items.unshift({ value: head.id, label: head.full_name })
      }
    }

    return items
  }, [heads.candidates, department.heads])

  const labelOf = (id: string) => headItems.find((item) => item.value === id)?.label ?? id

  const save = handleSubmit(async (values) => {
    const response = await run(
      { name: values.name, head_ids: values.head_ids },
      department.id
    )

    if (response) onSaved(response)
  })

  const formError =
    errors.name?.message ??
    errors.head_ids?.message ??
    (error && error.fieldErrors.length === 0 ? errorMessage(error) : null)

  return (
    <TableRow
      className="bg-(--radar-chip)/50 hover:bg-(--radar-chip)/50"
      onKeyDown={(event) => {
        if (event.key === "Escape") onCancel()
        if (event.key === "Enter" && (event.target as HTMLElement).tagName === "INPUT") {
          event.preventDefault()
          void save()
        }
      }}
    >
      <TableCell className="align-top">
        <Input
          autoFocus
          aria-label={t("nameLabel")}
          placeholder={t("namePlaceholder")}
          aria-invalid={!!errors.name}
          className={cn(inputClassName, "h-9 min-w-44")}
          {...register("name")}
        />
        {formError ? (
          <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">
            {formError}
          </p>
        ) : null}
      </TableCell>
      <TableCell className="align-top">
        <Controller
          name="head_ids"
          control={control}
          render={({ field }) => (
            // A department can have several heads, so this is a multi-select.
            <Select
              multiple
              name={field.name}
              value={field.value}
              onValueChange={(value) => field.onChange(value ?? [])}
              items={headItems}
              disabled={heads.isLoading && department.heads.length === 0}
            >
              <SelectTrigger
                aria-label={t("headLabel")}
                aria-invalid={!!errors.head_ids}
                className={cn(selectTriggerClassName, "data-[size=default]:h-9 w-full min-w-44")}
              >
                <SelectValue>
                  {(value: string[]) =>
                    value.length > 0 ? (
                      <span className="truncate">{value.map(labelOf).join(", ")}</span>
                    ) : (
                      <span className="text-muted-foreground">
                        {heads.isLoading ? t("headLoading") : t("noHead")}
                      </span>
                    )
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent
                alignItemWithTrigger={false}
                align="start"
                className={cn(
                  selectPopupClassName,
                  "w-max max-w-[min(22rem,calc(100vw-2rem))] min-w-(--anchor-width)"
                )}
              >
                {headItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    <span className="min-w-0 whitespace-normal">{item.label}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </TableCell>
      <TableCell className="align-top text-muted-foreground">
        <span className="inline-flex h-9 items-center">{createdAt}</span>
      </TableCell>
      <TableCell className="align-top">
        <div className="flex justify-end gap-1">
          <Button
            size="icon-sm"
            onClick={() => void save()}
            disabled={isPending}
            aria-label={isPending ? t("saving") : t("save")}
            title={t("save")}
            className="bg-(--radar-red) text-white hover:bg-(--radar-red-hover)"
          >
            <Check />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onCancel}
            disabled={isPending}
            aria-label={t("cancel")}
            title={t("cancel")}
          >
            <X />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  )
}
