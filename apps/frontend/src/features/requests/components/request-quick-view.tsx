"use client"

import Link from "next/link"
import { useFormatter, useLocale, useTranslations } from "next-intl"
import { ArrowUpRightIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { useErrorMessage } from "@/hooks/use-error-message"
import { getDirection } from "@/i18n/config"

import { useRequest } from "../hooks/use-request"
import { useRequestComments } from "../hooks/use-request-comments"
import type { RequestBrief, RequestDetails } from "../types"

import {
  ExpeditedBadge,
  ImpactBadge,
  StatusBadge,
  TypeBadge,
} from "./request-badges"
import { RequestField } from "./request-field"

type RequestQuickViewProps = {
  token: string | null
  request: RequestBrief | null
  onClose: () => void
}

/** Side panel with the summary of a request; the full request lives on the details page. */
export function RequestQuickView({
  token,
  request,
  onClose,
}: RequestQuickViewProps) {
  const locale = useLocale()
  const t = useTranslations("requests.quickView")

  return (
    <Sheet open={request !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={getDirection(locale) === "rtl" ? "left" : "right"}
        className="w-full sm:max-w-md"
      >
        {request ? (
          <>
            <SheetHeader>
              <SheetTitle className="pe-8">
                <span dir="ltr" className="font-mono text-sm text-muted-foreground">
                  {request.code ?? "-"}
                </span>
              </SheetTitle>
              <SheetDescription className="sr-only">
                {request.title}
              </SheetDescription>
            </SheetHeader>
            <QuickViewBody token={token} brief={request} />
            <div className="border-t p-4">
              <Button
                className="w-full"
                nativeButton={false} render={<Link href={`/requests/${request.id}`} />}
              >
                {t("openDetails")}
                <ArrowUpRightIcon data-icon="inline-end" className="rtl:-scale-x-100" />
              </Button>
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}

function QuickViewBody({
  token,
  brief,
}: {
  token: string | null
  brief: RequestBrief
}) {
  const t = useTranslations("requests.quickView")
  const tBoard = useTranslations("requests.board")
  const tLabels = useTranslations("requests.labels")
  const tDetails = useTranslations("requests.details")
  const format = useFormatter()
  const errorMessage = useErrorMessage()
  const { request, isLoading, error, reload } = useRequest(token, brief.id)
  const comments = useRequestComments(token, brief.id)
  const empty = tDetails("empty")
  const latest = (comments.comments ?? []).slice(-3).reverse()
  const evidenceCount = request ? request.evidence.filter(Boolean).length : 0
  const date = brief.submitted_at ?? brief.created_at

  return (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4">
      <div className="flex flex-col gap-3">
        <h3 className="text-lg leading-snug font-semibold">
          {brief.title ?? tBoard("untitledDraft")}
        </h3>
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={brief.status} />
          <TypeBadge type={brief.type} />
          {brief.business_impact ? (
            <ImpactBadge impact={brief.business_impact} />
          ) : null}
          {brief.is_expedited ? <ExpeditedBadge label={tBoard("expedited")} /> : null}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-4">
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
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ) : error ? (
        <p className="text-sm text-destructive">
          {errorMessage(error)}{" "}
          <button type="button" className="font-medium underline" onClick={reload}>
            {tBoard("retry")}
          </button>
        </p>
      ) : request ? (
        <>
          <Summary request={request} empty={empty} />
          <Badge variant="secondary" className="h-auto w-fit py-0.5">
            {t("evidenceCount", { count: evidenceCount })}
          </Badge>
        </>
      ) : null}

      <section className="flex flex-col gap-2 pb-2">
        <h4 className="text-sm font-semibold">{t("latestComments")}</h4>
        {comments.isLoading ? (
          <Skeleton className="h-12 w-full" />
        ) : latest.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("noComments")}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {latest.map((comment) => (
              <li key={comment.id} className="rounded-lg bg-muted/60 p-3 text-sm">
                <div className="mb-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">
                    {comment.author?.full_name}
                  </span>
                  <span>{comment.kind.title}</span>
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
    <dl className="flex flex-col gap-4">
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
