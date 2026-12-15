"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { CircleCheckIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

import type { RequestDetails } from "../types"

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
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-5 rounded-xl border bg-card p-6 text-center text-card-foreground">
      <CircleCheckIcon className="size-12 text-emerald-600 dark:text-emerald-400" />
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      <p dir="ltr" className="font-mono text-lg font-medium">
        {request.code}
      </p>
      <p className="sr-only">{t("trackingId", { code: request.code ?? "" })}</p>

      <dl className="grid w-full grid-cols-2 gap-4 text-start">
        <div className="flex flex-col gap-1">
          <dt className="text-xs font-medium text-muted-foreground">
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
        <Button nativeButton={false} render={<Link href={`/requests/${request.id}`} />}>
          {t("viewRequest")}
        </Button>
        <Button variant="outline" onClick={onNewRequest}>
          {t("newRequest")}
        </Button>
        <Button variant="ghost" nativeButton={false} render={<Link href="/requests" />}>
          {t("backToBoard")}
        </Button>
      </div>
    </div>
  )
}
