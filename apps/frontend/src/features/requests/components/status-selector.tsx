"use client"

import { useTranslations } from "next-intl"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useErrorMessage } from "@/hooks/use-error-message"
import { cn } from "@/lib/utils"

import { useStatusMove } from "../hooks/use-status-move"
import type { Option, RequestDetails, RequestStatus } from "../types"

import {
  errorAlertClassName,
  selectPopupClassName,
  selectTriggerClassName,
} from "./radar-styles"

type StatusSelectorProps = {
  token: string | null
  request: Pick<RequestDetails, "id" | "code" | "status" | "move_targets">
  onMoved: (request: RequestDetails) => void
  className?: string
}

/** Lets technology people move a request to another status (or close / decline it). Hidden for everyone else. */
export function StatusSelector({
  token,
  request,
  onMoved,
  className,
}: StatusSelectorProps) {
  const t = useTranslations("requests.move")
  const errorMessage = useErrorMessage()
  const mover = useStatusMove(token, onMoved)

  if (request.move_targets.length === 0) return null

  const items = request.move_targets.map((target) => ({
    value: target.id,
    label: target.title,
  }))

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
        {t("label")}
      </label>
      <Select
        // Controlled with no value so the trigger always shows the placeholder
        value={null}
        items={items}
        disabled={mover.isPending}
        onValueChange={(value) => {
          const target = request.move_targets.find(
            (option): option is Option<RequestStatus> => option.id === value
          )

          if (target) mover.move(request, target)
        }}
      >
        <SelectTrigger
          className={cn(selectTriggerClassName, "w-full font-semibold sm:w-64")}
          aria-label={t("label")}
        >
          <SelectValue placeholder={t("placeholder")} />
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          className={selectPopupClassName}
        >
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {mover.error ? (
        <p role="alert" className={errorAlertClassName}>
          {errorMessage(mover.error)}
        </p>
      ) : null}
      {mover.dialog}
    </div>
  )
}
