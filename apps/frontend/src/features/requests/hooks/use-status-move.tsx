"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"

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
import type { ApiError } from "@/lib/api-client"

import {
  errorAlertClassName,
  ghostButtonClassName,
  primaryButtonClassName,
  textareaClassName,
} from "@/lib/radar-styles"

import { moveNeedsReason } from "../constants"
import { requestsService } from "../services/requests-service"
import type { Option, RequestDetails, RequestStatus } from "../types"

type Movable = {
  id: string
  code: string | null
  status: Option<RequestStatus>
}

type Pending = { request: Movable; target: Option<RequestStatus> }

/**
 * Moves a request to another status (drag and drop or the status selector).
 * Closing, declining and moving back open a dialog first (declining and moving back need a reason); every other
 * move happens straight away. Render `dialog` somewhere in the tree.
 */
export function useStatusMove(
  token: string | null,
  onMoved: (request: RequestDetails) => void
) {
  const action = useAction(requestsService.move)
  const [pending, setPending] = useState<Pending | null>(null)

  async function submit(
    request: Movable,
    target: Option<RequestStatus>,
    reason?: string
  ) {
    if (!token) return false

    const response = await action.run(token, request.id, {
      status: target.id,
      ...(reason ? { reason } : {}),
    })

    if (!response) return false

    setPending(null)
    onMoved(response.data)

    return true
  }

  function move(request: Movable, target: Option<RequestStatus>) {
    action.reset()

    if (
      target.id === "closed" ||
      moveNeedsReason(request.status.id, target.id)
    ) {
      setPending({ request, target })

      return
    }

    void submit(request, target)
  }

  const dialog = pending ? (
    <MoveDialog
      pending={pending}
      isPending={action.isPending}
      error={action.error}
      onCancel={() => {
        setPending(null)
        action.reset()
      }}
      onConfirm={(reason) => submit(pending.request, pending.target, reason)}
    />
  ) : null

  return {
    move,
    dialog,
    isPending: action.isPending,
    error: pending ? null : action.error,
    resetError: action.reset,
  }
}

function MoveDialog({
  pending,
  isPending,
  error,
  onCancel,
  onConfirm,
}: {
  pending: Pending
  isPending: boolean
  error: ApiError | null
  onCancel: () => void
  onConfirm: (reason: string) => void
}) {
  const t = useTranslations("requests.move")
  const errorMessage = useErrorMessage()
  const [reason, setReason] = useState("")

  const { request, target } = pending
  const needsReason = moveNeedsReason(request.status.id, target.id)
  const trimmed = reason.trim()

  const hint =
    target.id === "closed"
      ? "closeHint"
      : target.id === "declined_deferred"
        ? "declineHint"
        : needsReason
          ? "backHint"
          : "moveHint"

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isPending) onCancel()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("title", { status: target.title })}</DialogTitle>
          <DialogDescription>
            {t(hint, { code: request.code ?? "", status: target.title })}
          </DialogDescription>
        </DialogHeader>

        <Textarea
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          rows={4}
          maxLength={2000}
          aria-label={t("noteLabel")}
          placeholder={t(needsReason ? "reasonPlaceholder" : "notePlaceholder")}
          className={textareaClassName}
        />

        {error ? (
          <p role="alert" className={errorAlertClassName}>
            {errorMessage(error)}
          </p>
        ) : null}

        <DialogFooter>
          <Button
            variant="ghost"
            className={ghostButtonClassName}
            disabled={isPending}
            onClick={onCancel}
          >
            {t("cancel")}
          </Button>
          <Button
            className={primaryButtonClassName}
            disabled={isPending || (needsReason && trimmed === "")}
            onClick={() => onConfirm(trimmed)}
          >
            {isPending ? t("saving") : t("confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
