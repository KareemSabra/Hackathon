"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { CircleCheckIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import type { RequestDetails } from "../types"

import {
  ghostButtonClassName,
  outlineButtonClassName,
  pageTitleClassName,
  primaryButtonClassName,
  surfaceClassName,
} from "./radar-styles"

import { StatusBadge } from "./request-badges"
import { RequestField } from "./request-field"

export function RequestSuccess({
  request,
  onNewRequest,
}: {
  request: RequestDetails
  onNewRequest: () => void
}) {
  const t = useTranslations("requests.success")
  const tDetails = useTranslations("requests.details")

  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-lg flex-col items-center gap-5 p-8 text-center text-card-foreground",
        surfaceClassName,
        "rounded-[22px]"
      )}
    >
      <span
        aria-hidden
        className="flex size-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
      >
        <CircleCheckIcon className="size-9" />
      </span>
      <h1 className={cn(pageTitleClassName, "text-[28px]")}>{t("title")}</h1>
      <p
        dir="ltr"
        className="rounded-md border border-(--radar-field-border)/60 bg-(--radar-chip) px-3 py-1.5 text-base font-bold tracking-[.04em] text-(--radar-chip-foreground)"
      >
        {request.code}
      </p>
      <p className="sr-only">{t("trackingId", { code: request.code ?? "" })}</p>

      <dl className="grid w-full grid-cols-2 gap-4 rounded-xl border border-border bg-(--radar-footer) p-4 text-start">
        <div className="flex flex-col gap-1">
          <dt className="text-xs font-bold text-muted-foreground">
            {t("status")}
          </dt>
          <dd>
            <StatusBadge status={request.status} />
          </dd>
        </div>
        <RequestField label={t("nextOwner")} empty={tDetails("empty")}>
          {request.current_owner?.title}
        </RequestField>
      </dl>

      <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
        <Button
          nativeButton={false}
          render={<Link href={`/requests/${request.id}`} replace />}
          className={primaryButtonClassName}
        >
          {t("viewRequest")}
        </Button>
        <Button variant="outline" onClick={onNewRequest} className={outlineButtonClassName}>
          {t("newRequest")}
        </Button>
        <Button
          variant="ghost"
          nativeButton={false}
          render={<Link href="/requests" replace />}
          className={ghostButtonClassName}
        >
          {t("backToBoard")}
        </Button>
      </div>
    </div>
  )
}
