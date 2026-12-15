"use client"

import type { ComponentProps } from "react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** Egypt's country calling code, shown as a fixed chip before the number. */
export const EGYPT_COUNTRY_CODE = "+20"

/** The national number typed after a fixed "+20" chip (same look as the company email input). */
export function EgyptPhoneInput({ className, ...props }: ComponentProps<typeof Input>) {
  return (
    <div
      dir="ltr"
      className="flex items-stretch overflow-hidden rounded-xl border-[1.5px] border-(--radar-field-border) bg-(--radar-field) transition-[border-color,box-shadow] focus-within:border-(--radar-red) focus-within:ring-4 focus-within:ring-(--radar-red)/20 has-[[aria-invalid=true]]:border-destructive"
    >
      <span className="flex items-center border-e border-border bg-(--radar-chip) px-3.5 font-(family-name:--font-display) text-sm font-semibold whitespace-nowrap text-(--radar-chip-foreground)">
        {EGYPT_COUNTRY_CODE}
      </span>
      <Input
        className={cn(
          "h-[41px] rounded-none border-0 bg-transparent px-3.5 text-sm text-foreground focus-visible:ring-0 aria-invalid:ring-0 md:text-sm dark:bg-transparent",
          className
        )}
        type="tel"
        inputMode="numeric"
        autoComplete="off"
        {...props}
      />
    </div>
  )
}

/**
 * Normalizes what was typed or pasted into the national number:
 * drops spaces / dashes, a pasted "+20" or "0020" prefix, and the leading trunk "0" (01012345678 → 1012345678).
 */
export function toEgyptNationalNumber(value: string) {
  let digits = value.replace(/[^\d+]/g, "")

  if (digits.startsWith(EGYPT_COUNTRY_CODE)) digits = digits.slice(EGYPT_COUNTRY_CODE.length)
  else if (digits.startsWith("0020")) digits = digits.slice(4)

  digits = digits.replace(/\D/g, "")

  return digits.startsWith("0") ? digits.slice(1) : digits
}
