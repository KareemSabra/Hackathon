"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useFormatter, useTranslations } from "next-intl"
import { ArrowLeftIcon, PencilIcon, Trash2Icon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useAction } from "@/hooks/use-action"
import { useErrorMessage } from "@/hooks/use-error-message"

import { useRequest } from "../hooks/use-request"
import { useSessionToken } from "../hooks/use-session-token"
import { requestsService } from "../services/requests-service"
import type { RequestDetails } from "../types"

import { CommentsThread } from "./comments-thread"
import { EvidenceGallery } from "./evidence-gallery"
import {
  ExpeditedBadge,
  ImpactBadge,
  StatusBadge,
  TypeBadge,
} from "./request-badges"
import { RequestField } from "./request-field"
import { StatusTimeline } from "./status-timeline"

export function RequestDetailsView({ id }: { id: string }) {
  const t = useTranslations("requests.details")
  const errorMessage = useErrorMessage()
  const { token } = useSessionToken()
  const { request, isLoading, error, reload } = useRequest(token, id)

  if (error) {
    const notFound = (error as { status?: number }).status === 404

    return (
      <div className="flex flex-col items-start gap-3">
        <BackLink />
        <p className="text-sm text-destructive">
          {notFound ? t("notFound") : `${t("loadError")} ${errorMessage(error)}`}
        </p>
        {notFound ? null : (
          <Button variant="outline" size="sm" onClick={reload}>
            {t("retry")}
          </Button>
        )}
      </div>
    )
  }

  if (isLoading || !request) {
    return (
      <div className="flex flex-col gap-4">
        <BackLink />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  return <Loaded token={token} request={request} />
}

function BackLink() {
  const t = useTranslations("requests.details")

  return (
    <Link
      href="/requests"
      className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeftIcon className="size-4 rtl:rotate-180" />
      {t("back")}
    </Link>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  )
}

function Loaded({
  token,
  request,
}: {
  token: string | null
  request: RequestDetails
}) {
  const t = useTranslations("requests.details")
  const tBoard = useTranslations("requests.board")
  const tLabels = useTranslations("requests.labels")
  const format = useFormatter()
  const router = useRouter()
  const errorMessage = useErrorMessage()
  const removal = useAction(requestsService.remove)
  const empty = t("empty")
  const isDefect = request.type.id === "defect"
  const date = request.submitted_at ?? request.created_at

  return (
    <div className="flex flex-col gap-5">
      <BackLink />

      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span dir="ltr" className="font-mono text-sm text-muted-foreground">
            {request.code ?? "-"}
          </span>
          {request.is_draft ? (
            <Badge variant="secondary" className="h-auto py-0.5">
              {t("draftBadge")}
            </Badge>
          ) : null}
        </div>
        <h1 className="text-2xl leading-tight font-semibold break-words">
          {request.title ?? tBoard("untitledDraft")}
        </h1>
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={request.status} />
          <TypeBadge type={request.type} />
          {request.business_impact ? (
            <ImpactBadge impact={request.business_impact} />
          ) : null}
          {request.is_expedited ? (
            <ExpeditedBadge label={tBoard("expedited")} />
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {request.can_edit ? (
            <Button
              size="sm"
              nativeButton={false} render={<Link href={`/requests/${request.id}/edit`} />}
            >
              <PencilIcon data-icon="inline-start" />
              {t("edit")}
            </Button>
          ) : request.is_owner && !request.is_draft ? (
            <p className="text-xs text-muted-foreground">{t("editLocked")}</p>
          ) : null}
          {request.can_delete && request.is_draft ? (
            <Button
              size="sm"
              variant="outline"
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
        </div>
        {removal.error ? (
          <p role="alert" className="text-sm text-destructive">
            {errorMessage(removal.error)}
          </p>
        ) : null}
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <Section title={isDefect ? t("sectionDefect") : t("sectionFeature")}>
            <dl className="grid gap-4 sm:grid-cols-2">
              {isDefect ? (
                <>
                  <RequestField label={tLabels("affectedScreen")} empty={empty} className="sm:col-span-2">
                    {request.affected_screen}
                  </RequestField>
                  <RequestField label={tLabels("stepsToReproduce")} empty={empty} multiline className="sm:col-span-2">
                    {request.steps_to_reproduce}
                  </RequestField>
                  <RequestField label={tLabels("actualResult")} empty={empty} multiline>
                    {request.actual_result}
                  </RequestField>
                  <RequestField label={tLabels("expectedResult")} empty={empty} multiline>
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
                  <RequestField label={tLabels("workaroundDescription")} empty={empty} multiline className="sm:col-span-2">
                    {request.workaround_description}
                  </RequestField>
                  <RequestField label={tLabels("additionalNotes")} empty={empty} multiline className="sm:col-span-2">
                    {request.additional_notes}
                  </RequestField>
                </>
              ) : (
                <>
                  <RequestField label={tLabels("currentProcess")} empty={empty} multiline className="sm:col-span-2">
                    {request.current_process}
                  </RequestField>
                  <RequestField label={tLabels("requestedFunctionality")} empty={empty} multiline className="sm:col-span-2">
                    {request.requested_functionality}
                  </RequestField>
                  <RequestField label={tLabels("expectedOutcome")} empty={empty} multiline className="sm:col-span-2">
                    {request.expected_outcome}
                  </RequestField>
                  <RequestField label={tLabels("affectedDepartments")} empty={empty}>
                    {(request.affected_departments ?? []).length > 0
                      ? format.list(
                          (request.affected_departments ?? [])
                            .filter((department) => department !== null)
                            .map((department) => department.title),
                          { type: "unit" }
                        )
                      : null}
                  </RequestField>
                  <RequestField label={tLabels("preferredDeliveryDate")} empty={empty}>
                    {request.preferred_delivery_date
                      ? format.dateTime(new Date(request.preferred_delivery_date), {
                          dateStyle: "medium",
                        })
                      : null}
                  </RequestField>
                  <RequestField label={tLabels("deadlineReason")} empty={empty} multiline className="sm:col-span-2">
                    {request.deadline_reason}
                  </RequestField>
                  <RequestField label={tLabels("additionalDetails")} empty={empty} multiline className="sm:col-span-2">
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

        <aside className="flex min-w-0 flex-col gap-5">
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
            <Section title={t("sectionHistory")}>
              <StatusTimeline token={token} requestId={request.id} />
            </Section>
          )}
        </aside>
      </div>
    </div>
  )
}
