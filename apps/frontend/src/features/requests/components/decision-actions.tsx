"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { CheckIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { useAction } from "@/hooks/use-action"
import { useErrorMessage } from "@/hooks/use-error-message"

import { requestsService } from "../services/requests-service"
import type { DecisionPayload, RequestDetails } from "../types"

import {
  errorAlertClassName,
  ghostButtonClassName,
  outlineButtonClassName,
  primaryButtonClassName,
  textareaClassName,
} from "./radar-styles"

type Stage = "hod" | "tech"
type Choice = "approve" | "negative"

type DecisionActionsProps = {
  token: string | null
  request: RequestDetails
  /** Called once the decision is saved, with the updated request. */
  onDecided: (request: RequestDetails) => void
}

/**
 * Approve / reject buttons for the HOD (while the request waits for approval) and approve / decline buttons for the
 * Head of Technology (while it waits for tech review). Saying no needs a reason; approving can carry a note.
 */
export function DecisionActions({ token, request, onDecided }: DecisionActionsProps) {
  const stage: Stage | null = request.can_hod_decide
    ? "hod"
    : request.can_tech_decide
      ? "tech"
      : null

  if (!stage) return null

  return (
    <DecisionControls
      key={request.status.id}
      stage={stage}
      token={token}
      request={request}
      onDecided={onDecided}
    />
  )
}

function DecisionControls({
  stage,
  token,
  request,
  onDecided,
}: DecisionActionsProps & { stage: Stage }) {
  const t = useTranslations("requests.decision")
  const errorMessage = useErrorMessage()
  const submit = useAction(
    stage === "hod" ? requestsService.hodDecision : requestsService.techDecision
  )
  const [choice, setChoice] = useState<Choice | null>(null)
  const [reason, setReason] = useState("")

  const negativeDecision = stage === "hod" ? "reject" : "decline"
  const isNegative = choice === "negative"
  const trimmed = reason.trim()
  const canSend = choice !== null && (!isNegative || trimmed !== "")

  function close() {
    setChoice(null)
    setReason("")
    submit.reset()
  }

  async function send() {
    if (!choice || !token) return

    const payload: DecisionPayload = isNegative
      ? { decision: negativeDecision, reason: trimmed }
      : { decision: "approve", ...(trimmed ? { reason: trimmed } : {}) }

    const response = await submit.run(token, request.id, payload)

    if (response) {
      close()
      onDecided(response.data)
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <p className="w-full text-[13px] font-medium text-muted-foreground">
          {t(`${stage}.prompt`)}
        </p>
        <Button
          className={primaryButtonClassName}
          onClick={() => setChoice("approve")}
        >
          <CheckIcon data-icon="inline-start" />
          {t(`${stage}.approve`)}
        </Button>
        <Button
          variant="outline"
          className={outlineButtonClassName}
          onClick={() => setChoice("negative")}
        >
          <XIcon data-icon="inline-start" />
          {t(`${stage}.negative`)}
        </Button>
      </div>

      <Dialog
        open={choice !== null}
        onOpenChange={(open) => {
          if (!open && !submit.isPending) close()
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t(`${stage}.${isNegative ? "negativeTitle" : "approveTitle"}`)}
            </DialogTitle>
            <DialogDescription>
              {t(`${stage}.${isNegative ? "negativeHint" : "approveHint"}`, {
                code: request.code ?? "",
              })}
            </DialogDescription>
          </DialogHeader>

          <Textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={4}
            maxLength={2000}
            aria-label={t(isNegative ? "reasonLabel" : "noteLabel")}
            placeholder={t(isNegative ? "reasonPlaceholder" : "notePlaceholder")}
            className={textareaClassName}
          />

          {submit.error ? (
            <p role="alert" className={errorAlertClassName}>
              {errorMessage(submit.error)}
            </p>
          ) : null}

          <DialogFooter>
            <Button
              variant="ghost"
              className={ghostButtonClassName}
              disabled={submit.isPending}
              onClick={close}
            >
              {t("cancel")}
            </Button>
            <Button
              className={primaryButtonClassName}
              disabled={!canSend || submit.isPending}
              onClick={send}
            >
              {submit.isPending
                ? t("saving")
                : t(`${stage}.${isNegative ? "negativeConfirm" : "approveConfirm"}`)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
