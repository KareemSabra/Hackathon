"use client"

import type { ComponentProps } from "react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

import { COMPANY_EMAIL_DOMAIN } from "../constants"

/** The part before the company domain, typed beside a fixed "@yourparts.com" chip. */
export function CompanyEmailInput({ className, ...props }: ComponentProps<typeof Input>) {
  return (
    <div
      dir="ltr"
      className="flex items-stretch overflow-hidden rounded-xl border-[1.5px] border-(--radar-field-border) bg-(--radar-field) transition-[border-color,box-shadow] focus-within:border-(--radar-red) focus-within:ring-4 focus-within:ring-(--radar-red)/20 has-[[aria-invalid=true]]:border-destructive"
    >
      <Input
        className={cn(
          "h-[50px] rounded-none border-0 bg-transparent px-4 text-[15px] text-foreground focus-visible:ring-0 aria-invalid:ring-0 md:text-[15px] dark:bg-transparent",
          className
        )}
        type="text"
        inputMode="email"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        {...props}
      />
      <span className="flex items-center border-s border-border bg-(--radar-chip) px-4 font-(family-name:--font-display) text-[15px] font-semibold whitespace-nowrap text-(--radar-chip-foreground)">
        {COMPANY_EMAIL_DOMAIN}
      </span>
    </div>
  )
}

/** Pasting a full email keeps only the part before the fixed domain. */
export function stripEmailDomain(value: string) {
  return value.includes("@") ? value.split("@")[0] : null
}
