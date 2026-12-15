"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { useFormatter, useTranslations } from "next-intl"

import { InlineAlert } from "@/components/inline-alert"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useErrorMessage } from "@/hooks/use-error-message"
import { cn } from "@/lib/utils"

import { useLog } from "../hooks/use-log"
import type { AuditChangeValue } from "../types"
import { recordName } from "../utils"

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
  const format = useFormatter()
  const errorMessage = useErrorMessage()
  const { log, isLoading, error } = useLog(logId)
  const current = log

  const labels = {
    yes: t("boolean.true"),
    no: t("boolean.false"),
    empty: t("emptyValue"),
  }

  const fieldLabel = (field: string) =>
    Object.hasOwn(FIELD_MESSAGE, field)
      ? t(FIELD_MESSAGE[field as keyof typeof FIELD_MESSAGE])
      : humanize(field)

  const name = current ? recordName(current) : null
  const actionId = current?.action?.id
  const savedNameDiffers =
    !!current?.subject && !!current.record.label && current.subject !== current.record.label

  return (
    <Sheet open={logId !== null} onOpenChange={(open) => { if (!open) onClose() }}>
      <SheetContent side="right" className="radar sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="text-lg font-extrabold text-(--radar-heading)">
            {current ? (name ?? t("list.unnamedRecord")) : t("details.title")}
          </SheetTitle>
          <SheetDescription>
            {current
              ? t("details.summary", {
                  action: current.action?.title ?? "—",
                  type: current.reference_type?.title ?? "—",
                })
              : t("details.description")}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 pb-6">
          {error ? <InlineAlert>{errorMessage(error)}</InlineAlert> : null}

          {isLoading && !current ? (
            <p className="text-sm text-muted-foreground">{t("details.loading")}</p>
          ) : null}

          {current ? (
            <dl className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border text-sm">
              <DetailRow label={t("details.record")}>
                <span className="font-semibold">{name ?? t("list.unnamedRecord")}</span>
                {savedNameDiffers ? (
                  <span className="block text-xs text-muted-foreground">
                    {t("details.savedAs", { name: current.subject ?? "" })}
                  </span>
                ) : null}
              </DetailRow>
              {current.record.id ? (
                <DetailRow label={t("details.recordId")}>
                  <bdi dir="ltr" className="font-mono text-xs break-all">
                    {current.record.id}
                  </bdi>
                </DetailRow>
              ) : null}
              <DetailRow label={t("details.actor")}>
                {current.user ? (
                  <>
                    <span className="font-semibold">{current.user.full_name}</span>
                    <bdi dir="ltr" className="block text-xs text-muted-foreground">
                      {current.user.email}
                    </bdi>
                  </>
                ) : (
                  t("list.unknownActor")
                )}
              </DetailRow>
              <DetailRow label={t("details.when")}>
                {format.dateTime(new Date(current.created_at), {
                  dateStyle: "full",
                  timeStyle: "short",
                })}
              </DetailRow>
              <DetailRow label={t("details.logId")}>
                <bdi dir="ltr" className="font-mono text-xs break-all">
                  {current.id}
                </bdi>
              </DetailRow>
            </dl>
          ) : null}

          {current ? (
            <section className="flex flex-col gap-3">
              <h3 className="text-sm font-extrabold text-(--radar-heading)">
                {t("details.changes", { count: current.changes.length })}
              </h3>

              {current.changes.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("details.noChanges")}</p>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {current.changes.map((change) => (
                    <li key={change.field} className="rounded-xl border border-border p-3">
                      <p className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                        {fieldLabel(change.field)}
                      </p>
                      <div className="mt-2 flex flex-col gap-1.5 text-sm">
                        {actionId !== "create" ? (
                          <ChangeValue tone="old" label={t("details.from")}>
                            {formatChangeValue(change.from, labels)}
                          </ChangeValue>
                        ) : null}
                        {actionId !== "delete" ? (
                          <ChangeValue tone="new" label={t("details.to")}>
                            {formatChangeValue(change.to, labels)}
                          </ChangeValue>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : null}

          {current?.record.request_id ? (
            <Link
              href={`/requests/${current.record.request_id}`}
              className="text-sm font-semibold text-(--radar-red) underline-offset-4 hover:underline"
            >
              {t("details.openRequest")}
            </Link>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  )
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-3 px-3.5 py-2.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  )
}

function ChangeValue({
  tone,
  label,
  children,
}: {
  tone: "old" | "new"
  label: string
  children: ReactNode
}) {
  return (
    <p
      className={cn(
        "flex items-start gap-2 rounded-lg px-2.5 py-1.5 break-words",
        tone === "old"
          ? "bg-destructive/8 text-foreground/80"
          : "bg-emerald-600/10 text-foreground dark:bg-emerald-400/10"
      )}
    >
      <span
        className={cn(
          "mt-0.5 shrink-0 text-[11px] font-bold uppercase",
          tone === "old" ? "text-destructive" : "text-emerald-700 dark:text-emerald-300"
        )}
      >
        {label}
      </span>
      <span className={cn("min-w-0", tone === "old" && "line-through decoration-destructive/40")}>
        {children}
      </span>
    </p>
  )
}
