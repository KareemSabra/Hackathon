"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"

import { InlineAlert } from "@/components/inline-alert"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useErrorMessage } from "@/hooks/use-error-message"

import { useLog } from "../hooks/use-log"
import type { AuditChangeValue } from "../types"

const FIELD_MESSAGE = {
  full_name: "fields.full_name",
  email: "fields.email",
  phone: "fields.phone",
  username: "fields.username",
  gender: "fields.gender",
  is_active: "fields.is_active",
  job_title: "fields.job_title",
  title: "fields.title",
  name: "fields.name",
  has_full_access: "fields.has_full_access",
  can_deactivate: "fields.can_deactivate",
  status: "fields.status",
  type: "fields.type",
  code: "fields.code",
  is_draft: "fields.is_draft",
  is_expedited: "fields.is_expedited",
  module: "fields.module",
  module_other: "fields.module_other",
  business_impact: "fields.business_impact",
  body: "fields.body",
  kind: "fields.kind",
  submitted_at: "fields.submitted_at",
} as const

function humanize(field: string) {
  return field.replaceAll("_", " ").replace(/^\w/, (letter) => letter.toUpperCase())
}

export function formatChangeValue(
  value: AuditChangeValue,
  labels: { yes: string; no: string; empty: string }
) {
  if (value === null || value === "") return labels.empty
  if (typeof value === "boolean") return value ? labels.yes : labels.no
  return String(value)
}

export function LogDetailsSheet({
  logId,
  onClose,
}: {
  logId: string | null
  onClose: () => void
}) {
  const t = useTranslations("logs")
  const errorMessage = useErrorMessage()
  const { log, isLoading, error } = useLog(logId)

  const labels = {
    yes: t("boolean.true"),
    no: t("boolean.false"),
    empty: t("emptyValue"),
  }

  const fieldLabel = (field: string) =>
    Object.hasOwn(FIELD_MESSAGE, field)
      ? t(FIELD_MESSAGE[field as keyof typeof FIELD_MESSAGE])
      : humanize(field)

  return (
    <Sheet open={logId !== null} onOpenChange={(open) => { if (!open) onClose() }}>
      <SheetContent side="right" className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{t("details.title")}</SheetTitle>
          <SheetDescription>
            {log?.subject ?? t("details.description")}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6">
          {error ? <InlineAlert>{errorMessage(error)}</InlineAlert> : null}

          {isLoading && !log ? (
            <p className="text-sm text-muted-foreground">{t("details.loading")}</p>
          ) : null}

          {log && log.changes.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("details.noChanges")}</p>
          ) : null}

          {log && log.changes.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {log.changes.map((change) => (
                <li key={change.field} className="rounded-xl border border-border p-3">
                  <p className="text-sm font-semibold">{fieldLabel(change.field)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{t("details.from")}</p>
                  <p className="text-sm break-words">{formatChangeValue(change.from, labels)}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{t("details.to")}</p>
                  <p className="text-sm break-words">{formatChangeValue(change.to, labels)}</p>
                </li>
              ))}
            </ul>
          ) : null}

          {log?.reference_type?.id === "request" && log.reference_id ? (
            <Link
              href={`/requests/${log.reference_id}`}
              className="text-sm font-semibold text-(--radar-red) underline-offset-4 hover:underline"
            >
              {t("details.openRecord")}
            </Link>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  )
}
