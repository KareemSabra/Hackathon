"use client"

import { cn } from "@/lib/utils"

export type CheckboxOption = {
  value: string
  label: string
  description?: string
}

type CheckboxListProps = {
  id?: string
  options: CheckboxOption[]
  value: string[]
  onChange: (value: string[]) => void
  disabled?: boolean
  invalid?: boolean
  emptyText?: string
  className?: string
}

/** A scrollable multi-select made of checkboxes (e.g. picking several departments or heads). */
export function CheckboxList({
  id,
  options,
  value,
  onChange,
  disabled,
  invalid,
  emptyText,
  className,
}: CheckboxListProps) {
  const selected = new Set(value)

  const toggle = (optionValue: string, checked: boolean) => {
    const next = new Set(selected)
    if (checked) next.add(optionValue)
    else next.delete(optionValue)
    // Keep the options' order so the payload is stable.
    onChange(options.map((option) => option.value).filter((v) => next.has(v)))
  }

  return (
    <div
      id={id}
      role="group"
      data-invalid={invalid || undefined}
      className={cn(
        "max-h-52 overflow-y-auto rounded-xl border-[1.5px] border-(--radar-field-border) bg-(--radar-field) p-1.5",
        invalid && "border-destructive",
        disabled && "opacity-60",
        className
      )}
    >
      {options.length === 0 ? (
        <p className="px-2 py-3 text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        options.map((option) => {
          const optionId = `${id ?? "checkbox-list"}-${option.value}`

          return (
            <label
              key={option.value}
              htmlFor={optionId}
              className="flex cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-muted"
            >
              <input
                id={optionId}
                type="checkbox"
                className="mt-0.5 size-4 shrink-0 accent-(--radar-red)"
                checked={selected.has(option.value)}
                disabled={disabled}
                onChange={(event) => toggle(option.value, event.target.checked)}
              />
              <span className="flex min-w-0 flex-col">
                <span className="font-medium">{option.label}</span>
                {option.description ? (
                  <span dir="ltr" className="truncate text-start text-xs text-muted-foreground">
                    {option.description}
                  </span>
                ) : null}
              </span>
            </label>
          )
        })
      )}
    </div>
  )
}
