"use client"

import type { ReactNode } from "react"
import { Controller, useFormContext } from "react-hook-form"

import {
  Field,
  FieldDescription,
  FieldError,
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
import { Textarea } from "@/components/ui/textarea"

import { cn } from "@/lib/utils"

import type { RequestFormValues } from "../types/schemas"

import {
  inputClassName,
  selectPopupClassName,
  selectTriggerClassName,
  textareaClassName,
} from "./radar-styles"

type FieldName = Exclude<
  keyof RequestFormValues,
  "evidence" | "supporting" | "affected_departments" | "type"
>

type BaseProps = {
  name: FieldName
  label: string
  required?: boolean
  hint?: string
  className?: string
}

function useFieldError(name: keyof RequestFormValues) {
  const {
    formState: { errors },
  } = useFormContext<RequestFormValues>()

  return errors[name] as { message?: string } | undefined
}

export function FieldFrame({
  name,
  label,
  required,
  hint,
  className,
  children,
  error,
}: {
  name: string
  label: string
  required?: boolean
  hint?: string
  className?: string
  children: ReactNode
  error?: { message?: string }
}) {
  return (
    <Field data-invalid={!!error} className={className}>
      <FieldLabel htmlFor={name} className="font-bold">
        {label}
        {required ? (
          <span aria-hidden className="text-(--radar-red)">
            *
          </span>
        ) : null}
      </FieldLabel>
      {children}
      {hint && !error ? <FieldDescription>{hint}</FieldDescription> : null}
      <FieldError errors={[error]} />
    </Field>
  )
}

export function FormText({
  placeholder,
  type = "text",
  dir,
  ...base
}: BaseProps & { placeholder?: string; type?: string; dir?: "ltr" }) {
  const { register } = useFormContext<RequestFormValues>()
  const error = useFieldError(base.name)

  return (
    <FieldFrame {...base} error={error}>
      <Input
        id={base.name}
        type={type}
        dir={dir}
        className={cn(inputClassName, dir && "text-start")}
        placeholder={placeholder}
        aria-invalid={!!error}
        {...register(base.name)}
      />
    </FieldFrame>
  )
}

export function FormTextarea({
  placeholder,
  rows = 4,
  ...base
}: BaseProps & { placeholder?: string; rows?: number }) {
  const { register } = useFormContext<RequestFormValues>()
  const error = useFieldError(base.name)

  return (
    <FieldFrame {...base} error={error}>
      <Textarea
        id={base.name}
        rows={rows}
        className={textareaClassName}
        placeholder={placeholder}
        aria-invalid={!!error}
        {...register(base.name)}
      />
    </FieldFrame>
  )
}

export function FormSelect({
  placeholder,
  options,
  ...base
}: BaseProps & {
  placeholder: string
  options: { value: string; label: string }[]
}) {
  const { control } = useFormContext<RequestFormValues>()
  const error = useFieldError(base.name)

  return (
    <FieldFrame {...base} error={error}>
      <Controller
        name={base.name}
        control={control}
        render={({ field }) => (
          <Select
            name={field.name}
            value={(field.value as string) || null}
            onValueChange={(value) => field.onChange(value ?? "")}
            items={options}
          >
            <SelectTrigger
              id={base.name}
              className={cn(selectTriggerClassName, "w-full")}
              aria-invalid={!!error}
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} className={selectPopupClassName}>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
    </FieldFrame>
  )
}
