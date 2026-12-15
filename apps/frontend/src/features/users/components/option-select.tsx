"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import {
  selectPopupClassName,
  selectTriggerClassName,
} from "@/lib/radar-styles"

import type { Option } from "../hooks/use-user-options"

type SelectOption = Option & { hint?: string }

/** Sentinel for "nothing selected", since the select needs a non-empty item value. */
export const EMPTY_OPTION = "__none__"

type OptionSelectProps = {
  id?: string
  name?: string
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder: string
  /** Adds a first item that maps back to "" (e.g. "No department", "All roles"). */
  emptyLabel?: string
  disabled?: boolean
  invalid?: boolean
  className?: string
  "aria-label"?: string
  /** "filter": compact bar style that highlights when a value is picked. */
  variant?: "field" | "filter"
}

/** A select over `{ value, label }` options whose empty value is "". */
export function OptionSelect({
  id,
  name,
  value,
  onChange,
  options,
  placeholder,
  emptyLabel,
  disabled,
  invalid,
  className = "w-full",
  "aria-label": ariaLabel,
  variant = "field",
}: OptionSelectProps) {
  const items: SelectOption[] = emptyLabel
    ? [{ value: EMPTY_OPTION, label: emptyLabel }, ...options]
    : options
  const selected = items.find((item) => item.value === (value || EMPTY_OPTION))

  return (
    <Select
      name={name}
      value={value || (emptyLabel ? EMPTY_OPTION : null)}
      onValueChange={(next) =>
        onChange(!next || next === EMPTY_OPTION ? "" : String(next))
      }
      items={items}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        className={cn(
          selectTriggerClassName,
          variant === "filter" && "font-semibold",
          variant === "filter" &&
            value &&
            "border-(--radar-blue) bg-(--radar-chip) text-(--radar-chip-foreground) dark:bg-(--radar-chip)",
          className
        )}
        aria-invalid={invalid}
        aria-label={ariaLabel}
        title={selected?.hint ? `${selected.label}: ${selected.hint}` : selected?.label}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      {/* Wider than the trigger and wrapping, so long names read in full */}
      <SelectContent
        alignItemWithTrigger={false}
        align="start"
        className={cn(
          selectPopupClassName,
          "w-max max-w-[min(22rem,calc(100vw-2rem))] min-w-(--anchor-width)"
        )}
      >
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            <span className="flex min-w-0 flex-col gap-0.5 whitespace-normal">
              <span>{item.label}</span>
              {item.hint ? (
                <span className="text-xs font-normal text-muted-foreground">{item.hint}</span>
              ) : null}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
