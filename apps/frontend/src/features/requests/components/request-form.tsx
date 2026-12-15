"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import {
  Controller,
  FormProvider,
  useForm,
  useWatch,
} from "react-hook-form"
import { AlertTriangleIcon } from "lucide-react"

import { PageBanner } from "@/components/page-banner"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useAction } from "@/hooks/use-action"
import { useGoBack } from "@/hooks/use-go-back"
import { useErrorMessage } from "@/hooks/use-error-message"
import { cn } from "@/lib/utils"

import {
  AFFECTED_DEPARTMENTS,
  AFFECTED_SCOPES,
  BUSINESS_IMPACTS,
  DEVICE_BROWSERS,
  EVIDENCE_RULES,
  ISSUE_FREQUENCIES,
  REQUEST_MODULES,
  REQUEST_TYPES,
  SUPPORTING_RULES,
  WORKAROUND_ANSWERS,
} from "../constants"
import { useSubmissionContext } from "../hooks/use-request"
import { useSessionToken } from "../hooks/use-session-token"
import { requestsService } from "../services/requests-service"
import type { RequestDetails, RequestFile, RequestPayload } from "../types"
import {
  createRequestSchema,
  type RequestFormValues,
  type UploadedFile,
} from "../types/schemas"

import { FieldFrame, FormSelect, FormText, FormTextarea } from "./form-fields"
import { FileUploader } from "./file-uploader"
import {
  errorAlertClassName,
  ghostButtonClassName,
  outlineButtonClassName,
  primaryButtonClassName,
} from "./radar-styles"
import { RequestField } from "./request-field"
import { RequestSection as Section } from "./request-section"
import { RequestSuccess } from "./request-success"

const EMPTY_VALUES: RequestFormValues = {
  type: "defect",
  title: "",
  module: "",
  module_other: "",
  business_impact: "",
  related_record_id: "",
  affected_screen: "",
  steps_to_reproduce: "",
  actual_result: "",
  expected_result: "",
  issue_frequency: "",
  affected_scope: "",
  has_workaround: "",
  workaround_description: "",
  device_browser: "",
  additional_notes: "",
  evidence: [],
  current_process: "",
  requested_functionality: "",
  expected_outcome: "",
  affected_departments: [],
  preferred_delivery_date: "",
  deadline_reason: "",
  additional_details: "",
  supporting: [],
}

const toUploaded = (files: (RequestFile | null)[]): UploadedFile[] =>
  files
    .filter((file): file is RequestFile => file !== null)
    .map((file) => ({
      id: file.id,
      name: file.original_file_name,
      size: file.file_size,
      url: file.file_url,
      content_type: file.content_type,
    }))

function toFormValues(request?: RequestDetails): RequestFormValues {
  if (!request) return EMPTY_VALUES

  return {
    type: request.type.id,
    title: request.title ?? "",
    module: request.module?.id ?? "",
    module_other: request.module_other ?? "",
    business_impact: request.business_impact?.id ?? "",
    related_record_id: request.related_record_id ?? "",
    affected_screen: request.affected_screen ?? "",
    steps_to_reproduce: request.steps_to_reproduce ?? "",
    actual_result: request.actual_result ?? "",
    expected_result: request.expected_result ?? "",
    issue_frequency: request.issue_frequency?.id ?? "",
    affected_scope: request.affected_scope?.id ?? "",
    has_workaround: request.has_workaround?.id ?? "",
    workaround_description: request.workaround_description ?? "",
    device_browser: request.device_browser?.id ?? "",
    additional_notes: request.additional_notes ?? "",
    evidence: toUploaded(request.evidence),
    current_process: request.current_process ?? "",
    requested_functionality: request.requested_functionality ?? "",
    expected_outcome: request.expected_outcome ?? "",
    affected_departments: (request.affected_departments ?? [])
      .filter((department) => department !== null)
      .map((department) => department.id),
    preferred_delivery_date: request.preferred_delivery_date?.slice(0, 10) ?? "",
    deadline_reason: request.deadline_reason ?? "",
    additional_details: request.additional_details ?? "",
    supporting: toUploaded(request.supporting_files),
  }
}

/** Empty strings are sent as "not provided" (undefined); the backend clears them. */
function toPayload(values: RequestFormValues, asDraft: boolean): RequestPayload {
  const text = (value: string) => value.trim() || undefined
  const choice = <T extends string>(value: string) => (value || undefined) as T | undefined

  const common = {
    type: values.type,
    ...(asDraft ? { save_as_draft: true } : {}),
    title: text(values.title),
    module: choice<NonNullable<RequestPayload["module"]>>(values.module),
    module_other: values.module === "other" ? text(values.module_other) : undefined,
    business_impact: choice<NonNullable<RequestPayload["business_impact"]>>(
      values.business_impact
    ),
    related_record_id: text(values.related_record_id),
  }

  if (values.type === "defect") {
    return {
      ...common,
      affected_screen: text(values.affected_screen),
      steps_to_reproduce: text(values.steps_to_reproduce),
      actual_result: text(values.actual_result),
      expected_result: text(values.expected_result),
      issue_frequency: choice(values.issue_frequency),
      affected_scope: choice(values.affected_scope),
      has_workaround: choice(values.has_workaround),
      workaround_description:
        values.has_workaround === "yes" ? text(values.workaround_description) : undefined,
      device_browser: choice(values.device_browser),
      additional_notes: text(values.additional_notes),
      evidence_ids: values.evidence.map((file) => file.id),
    }
  }

  return {
    ...common,
    current_process: text(values.current_process),
    requested_functionality: text(values.requested_functionality),
    expected_outcome: text(values.expected_outcome),
    affected_departments: values.affected_departments as RequestPayload["affected_departments"],
    preferred_delivery_date: text(values.preferred_delivery_date),
    deadline_reason: text(values.deadline_reason),
    additional_details: text(values.additional_details),
    supporting_ids: values.supporting.map((file) => file.id),
  }
}

const SERVER_FIELD_MAP: Record<string, keyof RequestFormValues> = {
  evidence_ids: "evidence",
  supporting_ids: "supporting",
}

type Intent = "submit" | "draft"

/** Create form, or edit form when `request` is given (drafts and requests waiting for HOD approval). */
export function RequestForm({ request }: { request?: RequestDetails }) {
  const t = useTranslations("requests.form")
  const tOptions = useTranslations("requests.options")
  const tLabels = useTranslations("requests.labels")
  const tValidation = useTranslations("requests.validation")
  const errorMessage = useErrorMessage()
  const router = useRouter()
  const { token } = useSessionToken()
  const { context } = useSubmissionContext(request ? null : token)

  const schema = useMemo(() => createRequestSchema(tValidation), [tValidation])
  const methods = useForm<RequestFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(request),
  })
  const { control, handleSubmit, getValues, setError, formState } = methods

  const type = useWatch({ control, name: "type" })
  const moduleValue = useWatch({ control, name: "module" })
  const impact = useWatch({ control, name: "business_impact" })
  const hasWorkaround = useWatch({ control, name: "has_workaround" })

  const isEditingSubmitted = !!request && !request.is_draft
  const [draftId, setDraftId] = useState<string | null>(
    request?.is_draft ? request.id : null
  )
  const [intent, setIntent] = useState<Intent>("submit")
  const [notice, setNotice] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState<RequestDetails | null>(null)
  const [uploading, setUploading] = useState({ evidence: false, supporting: false })
  const [showSummary, setShowSummary] = useState(false)

  // Cancel returns to the page the user came from (board, drafts, details, home...)
  const cancelHref = request
    ? request.is_draft
      ? "/requests?tab=drafts"
      : `/requests/${request.id}`
    : "/requests"
  const goBack = useGoBack(cancelHref)

  const save = useAction(
    async (values: RequestFormValues, asDraft: boolean) => {
      const payload = toPayload(values, asDraft)
      const id = draftId ?? (isEditingSubmitted ? request!.id : null)

      return id
        ? requestsService.update(token!, id, payload)
        : requestsService.create(token!, payload)
    }
  )

  // Server-side validation errors land on the matching fields.
  useEffect(() => {
    for (const { field, message } of save.error?.fieldErrors ?? []) {
      const name = SERVER_FIELD_MAP[field] ?? field

      if (name in EMPTY_VALUES) {
        setError(name as keyof RequestFormValues, { message })
      }
    }
  }, [save.error, setError])

  const busy = uploading.evidence || uploading.supporting
  const department = request?.department ?? context?.department ?? null
  const requester = request?.requester ?? context?.requester ?? null
  const hod = request?.approving_hod ?? context?.approving_hod ?? null

  async function send(values: RequestFormValues, asDraft: boolean) {
    setIntent(asDraft ? "draft" : "submit")
    setNotice(null)

    const response = await save.run(values, asDraft)

    if (!response) return

    if (asDraft) {
      setDraftId(response.data.id)
      setNotice(t("draftSaved"))
      // Replace the form in the history so "back" from the drafts list doesn't reopen it
      router.replace("/requests?tab=drafts")
    } else if (isEditingSubmitted) {
      router.replace(`/requests/${response.data.id}`)
    } else {
      setSubmitted(response.data)
    }
  }

  if (submitted) {
    return (
      <RequestSuccess
        request={submitted}
        onNewRequest={() => {
          methods.reset(EMPTY_VALUES)
          setSubmitted(null)
          setDraftId(null)
          setShowSummary(false)
        }}
      />
    )
  }

  const options = (
    values: readonly string[],
    group: string
  ): { value: string; label: string }[] =>
    values.map((value) => ({
      value,
      label: tOptions(`${group}.${value}` as Parameters<typeof tOptions>[0]),
    }))


  return (
    <FormProvider {...methods}>
      <form
        noValidate
        className="flex w-full flex-col gap-6"
        onSubmit={handleSubmit(
          (values) => {
            setShowSummary(false)

            return busy ? undefined : send(values, false)
          },
          () => setShowSummary(true)
        )}
      >
        <PageBanner
          title={
            request
              ? request.is_draft
                ? t("editDraftTitle")
                : t("editTitle", { code: request.code ?? "" })
              : t("newTitle")
          }
          description={
            <div className="flex flex-col gap-1">
              <p>{request ? t("editDescription") : t("newDescription")}</p>
              <p className="text-xs font-semibold text-white/70">{t("requiredHint")}</p>
            </div>
          }
        />

        {showSummary && Object.keys(formState.errors).length > 0 ? (
          <div role="alert" className={errorAlertClassName}>
            {t("validationSummary")}
          </div>
        ) : null}

        {/* Full width: the sections on the main side, a sticky summary with the actions beside them */}
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-6">
        <Section title={t("sectionGeneral")}>
          <FieldGroup>
            <Field>
              <FieldLabel className="font-bold">{t("requestType")}</FieldLabel>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <RadioGroup
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isEditingSubmitted}
                    className="grid gap-2 sm:grid-cols-2"
                  >
                    {REQUEST_TYPES.map((option) => (
                      <label
                        key={option}
                        className="flex cursor-pointer items-center gap-3 rounded-xl border-[1.5px] border-(--radar-field-border) bg-(--radar-field) p-3.5 text-sm font-bold transition-colors hover:border-(--radar-blue)/40 has-data-checked:border-(--radar-red) has-data-checked:bg-(--radar-red)/5 has-focus-visible:ring-4 has-focus-visible:ring-(--radar-red)/20"
                      >
                        <RadioGroupItem value={option} />
                        {tOptions(`type.${option}`)}
                      </label>
                    ))}
                  </RadioGroup>
                )}
              />
            </Field>


            <div className="grid gap-4 sm:grid-cols-2">
              <FormSelect
                name="module"
                label={tLabels("module")}
                required
                placeholder={t("modulePlaceholder")}
                options={options(REQUEST_MODULES, "module")}
              />
              {moduleValue === "other" ? (
                <FormText
                  name="module_other"
                  label={tLabels("moduleOther")}
                  required
                  placeholder={t("moduleOtherPlaceholder")}
                />
              ) : null}
            </div>

            <FormText
              name="title"
              label={tLabels("title")}
              required
              hint={t("titleHint")}
              placeholder={t("titlePlaceholder")}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <FormSelect
                name="business_impact"
                label={tLabels("businessImpact")}
                required
                hint={t("impactHint")}
                placeholder={t("impactPlaceholder")}
                options={options(BUSINESS_IMPACTS, "impact")}
              />
              <FormText
                name="related_record_id"
                label={tLabels("relatedRecord")}
                hint={t("relatedRecordHint")}
                placeholder={t("relatedRecordPlaceholder")}
                dir="ltr"
              />
            </div>
          </FieldGroup>
        </Section>

        {type === "defect" ? (
          <Section title={t("sectionDefect")}>
            <FieldGroup>
              <FormText
                name="affected_screen"
                label={tLabels("affectedScreen")}
                required
                placeholder={t("affectedScreenPlaceholder")}
              />
              <FormTextarea
                name="steps_to_reproduce"
                label={tLabels("stepsToReproduce")}
                required
                rows={5}
                placeholder={t("stepsPlaceholder")}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <FormTextarea
                  name="actual_result"
                  label={tLabels("actualResult")}
                  required
                  placeholder={t("actualPlaceholder")}
                />
                <FormTextarea
                  name="expected_result"
                  label={tLabels("expectedResult")}
                  required
                  placeholder={t("expectedPlaceholder")}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                <FormSelect
                  name="issue_frequency"
                  label={tLabels("issueFrequency")}
                  required
                  placeholder={t("frequencyPlaceholder")}
                  options={options(ISSUE_FREQUENCIES, "frequency")}
                />
                <FormSelect
                  name="affected_scope"
                  label={tLabels("affectedScope")}
                  required
                  placeholder={t("scopePlaceholder")}
                  options={options(AFFECTED_SCOPES, "scope")}
                />
                <FormSelect
                  name="has_workaround"
                  label={tLabels("hasWorkaround")}
                  placeholder={t("selectPlaceholder")}
                  options={options(WORKAROUND_ANSWERS, "workaround")}
                />
                <FormSelect
                  name="device_browser"
                  label={tLabels("deviceBrowser")}
                  required
                  placeholder={t("browserPlaceholder")}
                  options={options(DEVICE_BROWSERS, "browser")}
                />
              </div>
              {hasWorkaround === "yes" ? (
                <FormTextarea
                  name="workaround_description"
                  label={tLabels("workaroundDescription")}
                  rows={3}
                  placeholder={t("workaroundDescriptionPlaceholder")}
                />
              ) : null}
              <FormTextarea
                name="additional_notes"
                label={tLabels("additionalNotes")}
                rows={3}
                placeholder={t("notesPlaceholder")}
              />

              <Controller
                name="evidence"
                control={control}
                render={({ field, fieldState }) => (
                  <FieldFrame
                    name="evidence"
                    label={t("evidenceLabel")}
                    required
                    hint={t("evidenceHint")}
                    error={fieldState.error}
                  >
                    <FileUploader
                      id="evidence"
                      token={token}
                      referenceType="request_evidence"
                      rules={EVIDENCE_RULES}
                      value={field.value}
                      onChange={field.onChange}
                      onBusyChange={(value) =>
                        setUploading((current) => ({ ...current, evidence: value }))
                      }
                      label={t("evidenceUpload")}
                      invalid={!!fieldState.error}
                    />
                  </FieldFrame>
                )}
              />
            </FieldGroup>
          </Section>
        ) : (
          <Section title={t("sectionFeature")}>
            <FieldGroup>
              <FormTextarea
                name="current_process"
                label={tLabels("currentProcess")}
                required
                placeholder={t("currentProcessPlaceholder")}
              />
              <FormTextarea
                name="requested_functionality"
                label={tLabels("requestedFunctionality")}
                required
                placeholder={t("functionalityPlaceholder")}
              />
              <FormTextarea
                name="expected_outcome"
                label={tLabels("expectedOutcome")}
                required
                placeholder={t("outcomePlaceholder")}
              />

              <Controller
                name="affected_departments"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={!!fieldState.error}>
                    <FieldLabel className="font-bold">
                      {tLabels("affectedDepartments")}
                      <span aria-hidden className="text-(--radar-red)">
                        *
                      </span>
                    </FieldLabel>
                    <div className="grid gap-2 sm:grid-cols-3 2xl:grid-cols-5">
                      {AFFECTED_DEPARTMENTS.map((department) => (
                        <label
                          key={department}
                          className="flex cursor-pointer items-center gap-2.5 rounded-xl border-[1.5px] border-(--radar-field-border) bg-(--radar-field) p-3 text-sm font-semibold transition-colors hover:border-(--radar-blue)/40 has-data-checked:border-(--radar-red) has-data-checked:bg-(--radar-red)/5"
                        >
                          <Checkbox
                            checked={field.value.includes(department)}
                            onCheckedChange={(checked) =>
                              field.onChange(
                                checked
                                  ? [...field.value, department]
                                  : field.value.filter((item) => item !== department)
                              )
                            }
                          />
                          {tOptions(`departments.${department}`)}
                        </label>
                      ))}
                    </div>
                    {fieldState.error ? null : (
                      <FieldDescription>{t("departmentsHint")}</FieldDescription>
                    )}
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <FormText
                  name="preferred_delivery_date"
                  label={tLabels("preferredDeliveryDate")}
                  type="date"
                  dir="ltr"
                  hint={t("deliveryDateHint")}
                />
                <FormText
                  name="deadline_reason"
                  label={tLabels("deadlineReason")}
                  placeholder={t("deadlineReasonPlaceholder")}
                />
              </div>
              <FormTextarea
                name="additional_details"
                label={tLabels("additionalDetails")}
                rows={3}
                placeholder={t("detailsPlaceholder")}
              />

              <Controller
                name="supporting"
                control={control}
                render={({ field, fieldState }) => (
                  <FieldFrame
                    name="supporting"
                    label={t("supportingLabel")}
                    hint={t("supportingHint")}
                    error={fieldState.error}
                  >
                    <FileUploader
                      id="supporting"
                      token={token}
                      referenceType="request_supporting"
                      rules={SUPPORTING_RULES}
                      value={field.value}
                      onChange={field.onChange}
                      onBusyChange={(value) =>
                        setUploading((current) => ({ ...current, supporting: value }))
                      }
                      label={t("supportingUpload")}
                      invalid={!!fieldState.error}
                    />
                  </FieldFrame>
                )}
              />
            </FieldGroup>
          </Section>
        )}

        </div>

        <aside className="flex min-w-0 flex-col gap-4 xl:sticky xl:top-6">
          <Section title={t("sectionSummary")}>
            <dl className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
              <RequestField label={t("requesterReadOnly")} empty="-">
                {requester?.full_name}
              </RequestField>
              <RequestField label={t("departmentReadOnly")} empty="-">
                {department?.name}
              </RequestField>
              <RequestField label={t("approvingHodReadOnly")} empty={t("noHod")}>
                {hod?.full_name}
              </RequestField>
            </dl>
          </Section>

        {type === "defect" && impact === "critical" ? (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm leading-relaxed text-amber-900 dark:text-amber-200"
          >
            <AlertTriangleIcon className="mt-0.5 size-4 shrink-0" />
            {t("criticalNotice")}
          </div>
        ) : null}

        {save.error ? (
          <div role="alert" className={errorAlertClassName}>
            {errorMessage(save.error)}
          </div>
        ) : null}
        {notice ? (
          <p role="status" className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
            {notice}
          </p>
        ) : null}
        {busy ? (
          <p className="text-sm font-medium text-muted-foreground">
            {t("uploadingBlocked")}
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end xl:flex-col-reverse xl:items-stretch">
          <Button
            type="button"
            variant="ghost"
            className={ghostButtonClassName}
            disabled={save.isPending}
            onClick={goBack}
          >
            {t("cancel")}
          </Button>
          {isEditingSubmitted ? null : (
            <Button
              type="button"
              variant="outline"
              className={outlineButtonClassName}
              disabled={save.isPending || busy}
              onClick={() => void send(getValues(), true)}
            >
              {save.isPending && intent === "draft"
                ? t("savingDraft")
                : t("saveDraft")}
            </Button>
          )}
          <Button
            type="submit"
            className={cn(primaryButtonClassName, "h-[50px] text-[15px]")}
            disabled={save.isPending || busy}
          >
            {isEditingSubmitted
              ? save.isPending
                ? t("savingChanges")
                : t("saveChanges")
              : save.isPending && intent === "submit"
                ? t("submitting")
                : t("submit")}
          </Button>
        </div>
        </aside>
        </div>
      </form>
    </FormProvider>
  )
}
