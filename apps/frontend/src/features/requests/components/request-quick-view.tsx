"use client"

import Link from "next/link"
import { useFormatter, useLocale, useTranslations } from "next-intl"
import { ArrowUpRightIcon, PencilIcon, XIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { SlaBadge } from "@/features/sla"
import { useErrorMessage } from "@/hooks/use-error-message"
import { getDirection } from "@/i18n/config"
import { cn } from "@/lib/utils"

import { useRequest } from "../hooks/use-request"
import { useRequestComments } from "../hooks/use-request-comments"
import type { RequestBrief, RequestDetails } from "../types"

import { DecisionActions } from "./decision-actions"
import { outlineButtonClassName, primaryButtonClassName } from "./radar-styles"
import { StatusSelector } from "./status-selector"
import {
  ExpeditedBadge,
  ImpactBadge,
  StatusBadge,
  TypeBadge,
} from "./request-badges"
import { EvidenceGallery } from "./evidence-gallery"
import { RequestField } from "./request-field"

type RequestQuickViewProps = {
  token: string | null
  request: RequestBrief | null
  onClose: () => void
  /** Called after the HOD / Head of Technology approved or rejected the request from the panel. */
  onDecided?: () => void
}

/** Side panel with the summary of a request; the full request lives on the details page. */
export function RequestQuickView({
  token,
  request,
  onClose,
  onDecided,
}: RequestQuickViewProps) {
  const locale = useLocale()
  const t = useTranslations("requests.quickView")

  return (
    <Sheet open={request !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={getDirection(locale) === "rtl" ? "left" : "right"}
        showCloseButton={false}
        className="radar radar-app w-full gap-0 border-border bg-(--radar-card) p-0 text-foreground sm:max-w-lg"
      >
        {request ? (
          <>
            <SheetHeader className="relative flex-row items-center justify-between gap-3 overflow-hidden bg-(--radar-blue) px-5 py-4 text-white">
              <div
                aria-hidden
                className="pointer-events-none absolute -end-16 -top-24 size-48 rounded-full border border-white/10 bg-white/[.03]"
              />
              <SheetTitle className="relative font-(family-name:--font-display) text-white">
                <span
                  dir="ltr"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[13px] font-bold tracking-[.04em]"
                >
                  <span
                    aria-hidden
                    className="size-2 rounded-full bg-(--radar-red)"
                  />
                  {request.code ?? "-"}
                </span>
              </SheetTitle>
              <SheetDescription className="sr-only">
                {request.title}
              </SheetDescription>
              <SheetClose
                aria-label={t("close")}
                className="relative flex size-9 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white outline-none transition-colors hover:bg-white/20 focus-visible:ring-4 focus-visible:ring-white/30"
              >
                <XIcon className="size-4" />
              </SheetClose>
            </SheetHeader>
            <QuickViewPanel token={token} brief={request} onDecided={onDecided} />
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}

/** Loads the full request once for both the body and the footer actions. */
function QuickViewPanel({
  token,
  brief,
  onDecided,
}: {
  token: string | null
  brief: RequestBrief
  onDecided?: () => void
}) {
  const t = useTranslations("requests.quickView")
  const details = useRequest(token, brief.id)

  return (
    <>
      <QuickViewBody token={token} brief={brief} details={details} onDecided={onDecided} />
      <div className="flex gap-2 border-t border-border bg-(--radar-footer) p-4">
        {details.request?.can_edit ? (
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={`/requests/${brief.id}/edit`} />}
            className={cn(outlineButtonClassName, "h-[50px] text-[15px]")}
          >
            <PencilIcon data-icon="inline-start" />
            {t("editRequest")}
          </Button>
        ) : null}
        <Button
          className={cn(primaryButtonClassName, "h-[50px] flex-1 text-[15px]")}
          nativeButton={false}
          render={<Link href={`/requests/${brief.id}`} />}
        >
          {t("openDetails")}
          <ArrowUpRightIcon data-icon="inline-end" className="rtl:-scale-x-100" />
        </Button>
      </div>
    </>
  )
}

function QuickViewBody({
  token,
  brief,
  details,
  onDecided,
}: {
  token: string | null
  brief: RequestBrief
  details: ReturnType<typeof useRequest>
  onDecided?: () => void
}) {
  const t = useTranslations("requests.quickView")
  const tBoard = useTranslations("requests.board")
  const tLabels = useTranslations("requests.labels")
  const tDetails = useTranslations("requests.details")
  const format = useFormatter()
  const errorMessage = useErrorMessage()
  const { request, isLoading, error, reload } = details
  const comments = useRequestComments(token, brief.id)
  const empty = tDetails("empty")
  const latest = (comments.comments ?? []).slice(-3).reverse()
  const attachments = request
    ? [...request.evidence, ...request.supporting_files].filter(
        (file) => file !== null
      )
    : []
  const date = brief.submitted_at ?? brief.created_at

  return (
    <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-5 py-6">
      <div className="flex flex-col gap-3.5">
        <h3 className="text-[22px] leading-snug font-extrabold text-(--radar-heading)">
          {brief.title ?? tBoard("untitledDraft")}
        </h3>
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={brief.status} />
          <TypeBadge type={brief.type} />
          {brief.business_impact ? (
            <ImpactBadge impact={brief.business_impact} />
          ) : null}
          {brief.is_expedited ? <ExpeditedBadge label={tBoard("expedited")} /> : null}
          <SlaBadge sla={brief.sla} />
        </div>
      </div>

      {request ? (
        <DecisionActions
          token={token}
          request={request}
          onDecided={() => onDecided?.()}
        />
      ) : null}

      {request ? (
        <StatusSelector
          token={token}
          request={request}
          onMoved={() => onDecided?.()}
        />
      ) : null}

      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 rounded-2xl border border-border bg-(--radar-footer) p-4">
        <RequestField label={tLabels("requester")} empty={empty}>
          {brief.requester?.full_name}
        </RequestField>
        <RequestField label={tLabels("department")} empty={empty}>
          {brief.department?.name}
        </RequestField>
        <RequestField label={tLabels("module")} empty={empty}>
          {brief.module
            ? brief.module_other
              ? `${brief.module.title} (${brief.module_other})`
              : brief.module.title
            : null}
        </RequestField>
        <RequestField label={tLabels("currentOwner")} empty={empty}>
          {brief.current_owner?.title}
        </RequestField>
        <RequestField label={tLabels("submittedAt")} empty={empty}>
          {format.dateTime(new Date(date), { dateStyle: "medium" })}
        </RequestField>
        {request ? (
          <RequestField label={tLabels("approvingHod")} empty={empty}>
            {request.approving_hod?.full_name}
          </RequestField>
        ) : null}
      </dl>

      {isLoading ? (
        <div className="flex flex-col gap-2.5">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ) : error ? (
        <p role="alert" className="text-sm font-medium text-destructive">
          {errorMessage(error)}{" "}
          <button type="button" className="font-bold underline" onClick={reload}>
            {tBoard("retry")}
          </button>
        </p>
      ) : request ? (
        <>
          <Summary request={request} empty={empty} />
          {attachments.length > 0 ? (
            <section className="flex flex-col gap-2.5">
              <h4 className="text-xs font-bold text-muted-foreground">
                {t("evidenceCount", { count: attachments.length })}
              </h4>
              <EvidenceGallery files={attachments} />
            </section>
          ) : (
            <Badge
              variant="secondary"
              className="h-7 w-fit bg-(--radar-chip) px-3 py-0 text-xs font-semibold text-(--radar-chip-foreground)"
            >
              {t("evidenceCount", { count: 0 })}
            </Badge>
          )}
        </>
      ) : null}

      <section className="flex flex-col gap-3 pb-2">
        <h4 className="flex items-center gap-2.5 text-base font-extrabold text-(--radar-heading) before:h-4 before:w-1 before:rounded-full before:bg-(--radar-red)">
          {t("latestComments")}
        </h4>
        {comments.isLoading ? (
          <Skeleton className="h-14 w-full" />
        ) : latest.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("noComments")}</p>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {latest.map((comment) => (
              <li
                key={comment.id}
                className="rounded-xl border border-border bg-(--radar-footer) p-3.5 text-sm"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="font-bold text-foreground">
                    {comment.author?.full_name}
                  </span>
                  <span className="rounded-full bg-(--radar-chip) px-2 py-0.5 font-semibold text-(--radar-chip-foreground)">
                    {comment.kind.title}
                  </span>
                </div>
                <p className="line-clamp-3 break-words whitespace-pre-wrap">
                  {comment.body}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function Summary({ request, empty }: { request: RequestDetails; empty: string }) {
  const tLabels = useTranslations("requests.labels")
  const isDefect = request.type.id === "defect"

  return (
    <dl className="flex flex-col gap-5">
      {isDefect ? (
        <>
          <RequestField label={tLabels("affectedScreen")} empty={empty}>
            {request.affected_screen}
          </RequestField>
          <RequestField label={tLabels("actualResult")} empty={empty} multiline>
            {request.actual_result}
          </RequestField>
        </>
      ) : (
        <>
          <RequestField label={tLabels("requestedFunctionality")} empty={empty} multiline>
            {request.requested_functionality}
          </RequestField>
          <RequestField label={tLabels("expectedOutcome")} empty={empty} multiline>
            {request.expected_outcome}
          </RequestField>
        </>
      )}
    </dl>
  )
}
