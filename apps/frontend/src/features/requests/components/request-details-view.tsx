"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useFormatter, useTranslations } from "next-intl"
import { ArrowLeftIcon, LockIcon, PencilIcon, Trash2Icon } from "lucide-react"

import { PageBanner } from "@/components/page-banner"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { SlaBadge, SlaProgress } from "@/features/sla"
import { useAction } from "@/hooks/use-action"
import { useErrorMessage } from "@/hooks/use-error-message"
import { useGoBack } from "@/hooks/use-go-back"
import { cn } from "@/lib/utils"

import { useRequest } from "../hooks/use-request"
import { useSessionToken } from "../hooks/use-session-token"
import { requestsService } from "../services/requests-service"
import type { RequestDetails } from "../types"

import { CommentsThread } from "./comments-thread"
import { DecisionActions } from "./decision-actions"
import { DecisionSummary } from "./decision-summary"
import { EvidenceGallery } from "./evidence-gallery"
import {
  errorAlertClassName,
  outlineButtonClassName,
  primaryButtonClassName,
} from "./radar-styles"
import {
  ExpeditedBadge,
  ImpactBadge,
  StatusBadge,
  TypeBadge,
} from "./request-badges"
import { RequestField } from "./request-field"
import { RequestSection as Section } from "./request-section"
import { StatusSelector } from "./status-selector"
import { StatusTimeline } from "./status-timeline"

export function RequestDetailsView({ id }: { id: string }) {
  const t = useTranslations("requests.details")
  const errorMessage = useErrorMessage()
  const { token } = useSessionToken()
  const { request, isLoading, error, reload } = useRequest(token, id)

  if (error) {
    const notFound = (error as { status?: number }).status === 404

    return (
      <div className="flex flex-col items-start gap-4">
        <BackLink />
        <p role="alert" className={errorAlertClassName}>
          {notFound
            ? t("notFound")
            : `${t("loadError")} ${errorMessage(error)}`}
        </p>
        {notFound ? null : (
          <Button
            variant="outline"
            onClick={reload}
            className={cn(outlineButtonClassName, "h-9 px-4 text-[13px]")}
          >
            {t("retry")}
          </Button>
        )}
      </div>
    )
  }

  if (isLoading || !request) {
    return (
      <div className="flex flex-col gap-5">
        <Skeleton className="h-32 w-full rounded-[22px] bg-(--radar-blue)/25" />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <Skeleton className="h-80 w-full rounded-2xl bg-(--radar-card)/70" />
          <Skeleton className="h-64 w-full rounded-2xl bg-(--radar-card)/70" />
        </div>
      </div>
    )
  }

  return <Loaded token={token} request={request} onDecided={reload} />
}

/** Returns to the previous page (board, drafts, home...), or the board when opened directly. */
function BackLink({ onBanner = false }: { onBanner?: boolean }) {
  const t = useTranslations("requests.details")
  const goBack = useGoBack("/requests")

  return (
    <button
      type="button"
      onClick={goBack}
      className={
        onBanner
          ? cn(bannerGhostButtonClassName, "inline-flex items-center")
          : "inline-flex h-9 w-fit items-center gap-2 rounded-full border border-border bg-(--radar-card) px-3.5 text-[13px] font-bold text-(--radar-heading) shadow-sm transition-colors outline-none hover:bg-muted focus-visible:ring-4 focus-visible:ring-(--radar-red)/20"
      }
    >
      <ArrowLeftIcon className="size-4 rtl:rotate-180" />
      {t("back")}
    </button>
  )
}

/** White outlined button that sits on the blue banner. */
const bannerGhostButtonClassName =
  "h-11 gap-2 rounded-xl border border-white/30 px-4 text-sm font-bold text-white outline-none transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-4 focus-visible:ring-white/30 dark:hover:bg-white/10"

function Loaded({
  token,
  request,
  onDecided,
}: {
  token: string | null
  request: RequestDetails
  onDecided: () => void
}) {
  const t = useTranslations("requests.details")
  const tBoard = useTranslations("requests.board")
  const tLabels = useTranslations("requests.labels")
  const tDecision = useTranslations("requests.decision")
  const tSla = useTranslations("sla.progress")
  const format = useFormatter()
  const router = useRouter()
  const errorMessage = useErrorMessage()
  const removal = useAction(requestsService.remove)
  const empty = t("empty")
  const isDefect = request.type.id === "defect"
  const date = request.submitted_at ?? request.created_at

  return (
    <div className="flex flex-col gap-6">
      <PageBanner
        title={request.title ?? tBoard("untitledDraft")}
        description={
          <div className="flex flex-wrap items-center gap-2 pt-1.5">
            <span
              dir="ltr"
              className="inline-flex h-7 items-center rounded-full bg-white px-3 text-xs font-extrabold tracking-[.06em] text-(--radar-blue) shadow-sm"
            >
              {request.code ?? t("draftBadge")}
            </span>
            <StatusBadge status={request.status} onBanner />
            <TypeBadge type={request.type} onBanner />
            {request.business_impact ? (
              <ImpactBadge impact={request.business_impact} onBanner />
            ) : null}
            {request.is_expedited ? (
              <ExpeditedBadge label={tBoard("expedited")} />
            ) : null}
            <SlaBadge sla={request.sla} />
          </div>
        }
        actions={
          <>
            <BackLink onBanner />
            {request.can_delete && request.is_draft ? (
              <Button
                variant="ghost"
                className={bannerGhostButtonClassName}
                disabled={removal.isPending}
                onClick={async () => {
                  if (!window.confirm(t("deleteDraftConfirm"))) return

                  if (await removal.run(token!, request.id)) {
                    router.replace("/requests?tab=drafts")
                  }
                }}
              >
                <Trash2Icon data-icon="inline-start" />
                {t("deleteDraft")}
              </Button>
            ) : null}
            {request.can_edit ? (
              <Button
                nativeButton={false}
                render={<Link href={`/requests/${request.id}/edit`} />}
                className={primaryButtonClassName}
              >
                <PencilIcon data-icon="inline-start" />
                {t("editRequest")}
              </Button>
            ) : null}
          </>
        }
      />

      {request.is_owner && !request.is_draft && !request.can_edit ? (
        <p className="flex items-center gap-2 text-[13px] font-medium text-muted-foreground">
          <LockIcon aria-hidden className="size-3.5" />
          {t("editLocked")}
        </p>
      ) : null}
      {removal.error ? (
        <p role="alert" className={errorAlertClassName}>
          {errorMessage(removal.error)}
        </p>
      ) : null}
      <DecisionActions
        token={token}
        request={request}
        onDecided={() => onDecided()}
      />
      <StatusSelector
        token={token}
        request={request}
        onMoved={() => onDecided()}
      />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <Section title={isDefect ? t("sectionDefect") : t("sectionFeature")}>
            <dl className="grid gap-4 sm:grid-cols-2">
              {isDefect ? (
                <>
                  <RequestField
                    label={tLabels("affectedScreen")}
                    empty={empty}
                    className="sm:col-span-2"
                  >
                    {request.affected_screen}
                  </RequestField>
                  <RequestField
                    label={tLabels("stepsToReproduce")}
                    empty={empty}
                    multiline
                    className="sm:col-span-2"
                  >
                    {request.steps_to_reproduce}
                  </RequestField>
                  <RequestField
                    label={tLabels("actualResult")}
                    empty={empty}
                    multiline
                  >
                    {request.actual_result}
                  </RequestField>
                  <RequestField
                    label={tLabels("expectedResult")}
                    empty={empty}
                    multiline
                  >
                    {request.expected_result}
                  </RequestField>
                  <RequestField label={tLabels("issueFrequency")} empty={empty}>
                    {request.issue_frequency?.title}
                  </RequestField>
                  <RequestField label={tLabels("affectedScope")} empty={empty}>
                    {request.affected_scope?.title}
                  </RequestField>
                  <RequestField label={tLabels("hasWorkaround")} empty={empty}>
                    {request.has_workaround?.title}
                  </RequestField>
                  <RequestField label={tLabels("deviceBrowser")} empty={empty}>
                    {request.device_browser?.title}
                  </RequestField>
                  <RequestField
                    label={tLabels("workaroundDescription")}
                    empty={empty}
                    multiline
                    className="sm:col-span-2"
                  >
                    {request.workaround_description}
                  </RequestField>
                  <RequestField
                    label={tLabels("additionalNotes")}
                    empty={empty}
                    multiline
                    className="sm:col-span-2"
                  >
                    {request.additional_notes}
                  </RequestField>
                </>
              ) : (
                <>
                  <RequestField
                    label={tLabels("currentProcess")}
                    empty={empty}
                    multiline
                    className="sm:col-span-2"
                  >
                    {request.current_process}
                  </RequestField>
                  <RequestField
                    label={tLabels("requestedFunctionality")}
                    empty={empty}
                    multiline
                    className="sm:col-span-2"
                  >
                    {request.requested_functionality}
                  </RequestField>
                  <RequestField
                    label={tLabels("expectedOutcome")}
                    empty={empty}
                    multiline
                    className="sm:col-span-2"
                  >
                    {request.expected_outcome}
                  </RequestField>
                  <RequestField
                    label={tLabels("affectedDepartments")}
                    empty={empty}
                  >
                    {(request.affected_departments ?? []).length > 0
                      ? format.list(
                          (request.affected_departments ?? [])
                            .filter((department) => department !== null)
                            .map((department) => department.title),
                          { type: "unit" }
                        )
                      : null}
                  </RequestField>
                  <RequestField
                    label={tLabels("preferredDeliveryDate")}
                    empty={empty}
                  >
                    {request.preferred_delivery_date
                      ? format.dateTime(
                          new Date(request.preferred_delivery_date),
                          {
                            dateStyle: "medium",
                          }
                        )
                      : null}
                  </RequestField>
                  <RequestField
                    label={tLabels("deadlineReason")}
                    empty={empty}
                    multiline
                    className="sm:col-span-2"
                  >
                    {request.deadline_reason}
                  </RequestField>
                  <RequestField
                    label={tLabels("additionalDetails")}
                    empty={empty}
                    multiline
                    className="sm:col-span-2"
                  >
                    {request.additional_details}
                  </RequestField>
                </>
              )}
            </dl>
          </Section>

          {isDefect ? (
            <Section title={t("sectionEvidence")}>
              <EvidenceGallery files={request.evidence} />
            </Section>
          ) : null}

          {request.supporting_files.filter(Boolean).length > 0 || !isDefect ? (
            <Section title={t("sectionSupporting")}>
              <EvidenceGallery files={request.supporting_files} />
            </Section>
          ) : null}

          {request.is_draft ? null : (
            <Section title={t("sectionComments")}>
              <CommentsThread
                token={token}
                requestId={request.id}
                canComment={request.can_comment}
              />
            </Section>
          )}
        </div>

        <aside className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-6">
          <Section title={t("sectionOverview")}>
            <dl className="grid grid-cols-2 gap-4">
              <RequestField label={tLabels("requester")} empty={empty}>
                {request.requester?.full_name}
              </RequestField>
              <RequestField label={tLabels("department")} empty={empty}>
                {request.department?.name}
              </RequestField>
              <RequestField label={tLabels("approvingHod")} empty={empty}>
                {request.approving_hod?.full_name}
              </RequestField>
              <RequestField label={tLabels("currentOwner")} empty={empty}>
                {request.current_owner?.title}
              </RequestField>
              <RequestField label={tLabels("module")} empty={empty}>
                {request.module
                  ? request.module_other
                    ? `${request.module.title} (${request.module_other})`
                    : request.module.title
                  : null}
              </RequestField>
              <RequestField label={tLabels("businessImpact")} empty={empty}>
                {request.business_impact?.title}
              </RequestField>
              <RequestField label={tLabels("relatedRecord")} empty={empty}>
                {request.related_record_id ? (
                  <span dir="ltr">{request.related_record_id}</span>
                ) : null}
              </RequestField>
              <RequestField label={tLabels("submittedAt")} empty={empty}>
                {format.dateTime(new Date(date), { dateStyle: "medium" })}
              </RequestField>
            </dl>
          </Section>

          {request.is_draft ? null : (
            <Section title={tSla("title")}>
              <SlaProgress
                clocks={request.sla_clocks}
                timeZone={request.sla_time_zone}
                dayMinutes={request.sla_day_minutes}
              />
            </Section>
          )}

          {request.hod_decision || request.tech_decision ? (
            <Section title={tDecision("sectionTitle")}>
              <div className="flex flex-col gap-5">
                {request.hod_decision ? (
                  <DecisionSummary
                    stage="hod"
                    decision={request.hod_decision}
                  />
                ) : null}
                {request.tech_decision ? (
                  <DecisionSummary
                    stage="tech"
                    decision={request.tech_decision}
                  />
                ) : null}
              </div>
            </Section>
          ) : null}

          {request.is_draft ? null : (
            <Section title={t("sectionHistory")}>
              {/* Remounted on every status change so the timeline reloads */}
              <StatusTimeline
                key={`${request.status.id}:${request.updated_at ?? ""}`}
                token={token}
                requestId={request.id}
              />
            </Section>
          )}
        </aside>
      </div>
    </div>
  )
}
