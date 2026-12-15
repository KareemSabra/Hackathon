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

/** Sentinel for "nothing selected", since the select needs a non-empty item value. */
export const EMPTY_OPTION = "__none__"

type OptionSelectProps = {
  id?: string
  name?: string
  value: string
  onChange: (value: string) => void
  options: Option[]
  placeholder: string
  /** Adds a first item that maps back to "" (e.g. "No department", "All roles"). */
  emptyLabel?: string
  disabled?: boolean
  invalid?: boolean
  className?: string
  "aria-label"?: string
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
}: OptionSelectProps) {
  const items = emptyLabel
    ? [{ value: EMPTY_OPTION, label: emptyLabel }, ...options]
    : options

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
        className={cn(selectTriggerClassName, className)}
        aria-invalid={invalid}
        aria-label={ariaLabel}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} className={selectPopupClassName}>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
