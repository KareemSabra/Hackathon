"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { useFormatter, useTranslations } from "next-intl"
import {
  ArrowRightIcon,
  ClockIcon,
  FileTextIcon,
  HashIcon,
  UserIcon,
  XIcon,
} from "lucide-react"

import { InlineAlert } from "@/components/inline-alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import { useErrorMessage } from "@/hooks/use-error-message"
import {
  primaryButtonClassName,
  sectionTitleClassName,
  surfaceClassName,
} from "@/lib/radar-styles"
import { cn } from "@/lib/utils"

import { useLog } from "../hooks/use-log"
import type { AuditChangeValue } from "../types"
import { actionTone, actionVariant, recordName } from "../utils"

const FIELD_MESSAGE = {
  full_name: "fields.full_name",
  email: "fields.email",
  phone: "fields.phone",
  username: "fields.username",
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
      <SheetContent
        side="right"
        showCloseButton={false}
        className="radar radar-app gap-0 bg-(--radar-page) p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl"
      >
        {/* Blue header, same look as the page banners */}
        <header className="relative shrink-0 overflow-hidden bg-(--radar-blue) px-6 pt-6 pb-7 text-white">
          <div
            aria-hidden
            className="pointer-events-none absolute -end-16 -top-28 size-60 rounded-full border border-white/10 bg-white/[.03]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -end-2 -top-16 size-36 rounded-full border border-white/10"
          />

          <SheetClose
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="absolute end-3 top-3 z-10 text-white hover:bg-white/15 hover:text-white dark:hover:bg-white/15"
              />
            }
          >
            <XIcon />
            <span className="sr-only">{t("details.close")}</span>
          </SheetClose>

          <div className="relative flex flex-col gap-3 pe-8">
            {current ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-bold">
                  <span aria-hidden className={cn("size-2 rounded-full", actionTone(actionId))} />
                  {current.action?.title ?? "—"}
                </span>
                {current.reference_type ? (
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white/90">
                    {current.reference_type.title}
                  </span>
                ) : null}
              </div>
            ) : null}
            <SheetTitle className="text-[clamp(22px,2.6vw,28px)] leading-[1.15] font-extrabold break-words text-white ltr:italic">
              {current ? (name ?? t("list.unnamedRecord")) : t("details.title")}
            </SheetTitle>
            <SheetDescription className="text-sm text-white/80">
              {current
                ? t("details.headline", {
                    actor: current.user?.full_name ?? t("list.unknownActor"),
                    when: format.relativeTime(new Date(current.created_at)),
                  })
                : t("details.description")}
            </SheetDescription>
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 pb-8 sm:p-5">
          {error ? <InlineAlert>{errorMessage(error)}</InlineAlert> : null}

          {isLoading && !current ? (
            <div role="status" aria-label={t("details.loading")} className="flex flex-col gap-4">
              <Skeleton className="h-36 w-full rounded-2xl bg-(--radar-card)/70" />
              <Skeleton className="h-28 w-full rounded-2xl bg-(--radar-card)/70" />
              <Skeleton className="h-48 w-full rounded-2xl bg-(--radar-card)/70" />
            </div>
          ) : null}

          {current ? (
            <>
              <section className={cn("flex flex-col gap-4 p-5", surfaceClassName)}>
                <h3 className={cn(sectionTitleClassName, "text-base")}>
                  {t("details.recordSection")}
                </h3>
                <dl className="flex flex-col gap-3.5 text-sm">
                  <DetailRow icon={FileTextIcon} label={t("details.record")}>
                    <span className="font-semibold text-foreground">
                      {name ?? t("list.unnamedRecord")}
                    </span>
                    {savedNameDiffers ? (
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {t("details.savedAs", { name: current.subject ?? "" })}
                      </span>
                    ) : null}
                  </DetailRow>
                  <DetailRow icon={HashIcon} label={t("details.action")}>
                    <span className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={actionVariant(actionId)}>{current.action?.title ?? "—"}</Badge>
                      {current.reference_type ? (
                        <span className="rounded-md bg-(--radar-chip) px-1.5 py-px text-xs font-semibold text-(--radar-chip-foreground)">
                          {current.reference_type.title}
                        </span>
                      ) : null}
                    </span>
                  </DetailRow>
                  {current.record.id ? (
                    <DetailRow icon={HashIcon} label={t("details.recordId")}>
                      <IdValue value={current.record.id} />
                    </DetailRow>
                  ) : null}
                </dl>
                {current.record.request_id ? (
                  <Button
                    nativeButton={false}
                    render={<Link href={`/requests/${current.record.request_id}`} />}
                    className={cn(primaryButtonClassName, "h-10 w-full text-[13px] sm:w-fit")}
                  >
                    {t("details.openRequest")}
                    <ArrowRightIcon data-icon="inline-end" className="rtl:-scale-x-100" />
                  </Button>
                ) : null}
              </section>

              <section className={cn("flex flex-col gap-4 p-5", surfaceClassName)}>
                <h3 className={cn(sectionTitleClassName, "text-base")}>
                  {t("details.whoWhen")}
                </h3>
                <dl className="flex flex-col gap-3.5 text-sm">
                  <DetailRow icon={UserIcon} label={t("details.actor")}>
                    {current.user ? (
                      <>
                        <span className="font-semibold text-foreground">
                          {current.user.full_name}
                        </span>
                        <bdi dir="ltr" className="block text-xs text-muted-foreground">
                          {current.user.email}
                        </bdi>
                      </>
                    ) : (
                      <span className="text-muted-foreground">{t("list.unknownActor")}</span>
                    )}
                  </DetailRow>
                  <DetailRow icon={ClockIcon} label={t("details.when")}>
                    <time dateTime={current.created_at} className="text-foreground">
                      {format.dateTime(new Date(current.created_at), {
                        dateStyle: "full",
                        timeStyle: "short",
                      })}
                    </time>
                  </DetailRow>
                  <DetailRow icon={HashIcon} label={t("details.logId")}>
                    <IdValue value={current.id} />
                  </DetailRow>
                </dl>
              </section>

              <section className={cn("flex flex-col gap-4 p-5", surfaceClassName)}>
                <div className="flex items-center justify-between gap-3">
                  <h3 className={cn(sectionTitleClassName, "text-base")}>
                    {t("details.changesTitle")}
                  </h3>
                  {current.changes.length > 0 ? (
                    <span className="rounded-full bg-(--radar-chip) px-2.5 py-0.5 text-xs font-bold text-(--radar-chip-foreground)">
                      {t("details.changes", { count: current.changes.length })}
                    </span>
                  ) : null}
                </div>

                {current.changes.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-(--radar-field-border) px-4 py-6 text-center text-sm text-muted-foreground">
                    {t("details.noChanges")}
                  </p>
                ) : (
                  <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border">
                    {current.changes.map((change) => (
                      <li
                        key={change.field}
                        className="grid gap-2 bg-(--radar-field) p-3.5 sm:grid-cols-[9rem_1fr] sm:gap-4"
                      >
                        <p className="pt-1 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                          {fieldLabel(change.field)}
                        </p>
                        <div className="flex min-w-0 flex-col gap-1.5 text-sm">
                          {actionId !== "create" ? (
                            <ChangeValue
                              tone="old"
                              label={t("details.from")}
                              empty={change.from === null || change.from === ""}
                            >
                              {formatChangeValue(change.from, labels)}
                            </ChangeValue>
                          ) : null}
                          {actionId !== "delete" ? (
                            <ChangeValue
                              tone="new"
                              label={t("details.to")}
                              empty={change.to === null || change.to === ""}
                            >
                              {formatChangeValue(change.to, labels)}
                            </ChangeValue>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  )
}

function DetailRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof UserIcon
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-(--radar-chip) text-(--radar-chip-foreground)">
        <Icon aria-hidden className="size-4" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
        <dd className="min-w-0 break-words">{children}</dd>
      </div>
    </div>
  )
}

function IdValue({ value }: { value: string }) {
  return (
    <bdi
      dir="ltr"
      className="block w-fit max-w-full rounded-md bg-(--radar-footer) px-2 py-0.5 font-mono text-xs break-all text-foreground"
    >
      {value}
    </bdi>
  )
}

function ChangeValue({
  tone,
  label,
  empty,
  children,
}: {
  tone: "old" | "new"
  label: string
  empty: boolean
  children: ReactNode
}) {
  return (
    <p
      className={cn(
        "flex items-start gap-2.5 rounded-lg px-3 py-2 break-words",
        tone === "old"
          ? "bg-destructive/8 text-foreground/80 dark:bg-destructive/15"
          : "bg-emerald-600/10 text-foreground dark:bg-emerald-400/10"
      )}
    >
      <span
        className={cn(
          "mt-0.5 w-9 shrink-0 text-[11px] font-bold uppercase",
          tone === "old" ? "text-destructive" : "text-emerald-700 dark:text-emerald-300"
        )}
      >
        {label}
      </span>
      <span
        className={cn(
          "min-w-0 flex-1 whitespace-pre-wrap",
          empty
            ? "text-muted-foreground"
            : tone === "old" && "line-through decoration-destructive/50"
        )}
      >
        {children}
      </span>
    </p>
  )
}
