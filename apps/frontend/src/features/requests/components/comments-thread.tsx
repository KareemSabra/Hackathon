"use client"

import { useState } from "react"
import { useFormatter, useTranslations } from "next-intl"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { useErrorMessage } from "@/hooks/use-error-message"
import { cn } from "@/lib/utils"

import { useRequestComments } from "../hooks/use-request-comments"
import type { CommentKind, RequestComment } from "../types"

import {
  errorAlertClassName,
  ghostButtonClassName,
  primaryButtonClassName,
  textareaClassName,
} from "./radar-styles"

type CommentsThreadProps = {
  token: string | null
  requestId: string
  canComment: boolean
}

export function CommentsThread({ token, requestId, canComment }: CommentsThreadProps) {
  const t = useTranslations("requests.comments")
  const errorMessage = useErrorMessage()
  const thread = useRequestComments(token, requestId)
  const [editingId, setEditingId] = useState<string | null>(null)

  return (
    <div className="flex flex-col gap-4">
      {thread.error ? (
        <p role="alert" className={errorAlertClassName}>
          {t("loadError")}{" "}
          <button type="button" className="font-bold underline" onClick={thread.reload}>
            {t("retry")}
          </button>
        </p>
      ) : thread.isLoading ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : thread.comments && thread.comments.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {thread.comments.map((comment) => (
            <li key={comment.id}>
              <CommentItem
                comment={comment}
                isEditing={editingId === comment.id}
                isSaving={thread.isSaving}
                onEdit={() => setEditingId(comment.id)}
                onCancel={() => setEditingId(null)}
                onSave={async (body) => {
                  if (await thread.update(comment.id, body)) setEditingId(null)
                }}
                onDelete={() => {
                  if (window.confirm(t("deleteConfirm"))) void thread.remove(comment.id)
                }}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">{t("empty")}</p>
      )}

      {thread.actionError ? (
        <p role="alert" className={errorAlertClassName}>
          {errorMessage(thread.actionError)}
        </p>
      ) : null}

      {canComment ? (
        <CommentComposer
          isSaving={thread.isSaving}
          onSubmit={(payload) => thread.add(payload)}
        />
      ) : (
        <p className="text-sm text-muted-foreground">{t("cannotComment")}</p>
      )}
    </div>
  )
}

function CommentItem({
  comment,
  isEditing,
  isSaving,
  onEdit,
  onCancel,
  onSave,
  onDelete,
}: {
  comment: RequestComment
  isEditing: boolean
  isSaving: boolean
  onEdit: () => void
  onCancel: () => void
  onSave: (body: string) => void
  onDelete: () => void
}) {
  const t = useTranslations("requests.comments")
  const format = useFormatter()
  const [draft, setDraft] = useState(comment.body)

  return (
    <article className="flex flex-col gap-2.5 rounded-xl border border-border bg-(--radar-footer) p-4">
      <header className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span className="text-sm font-bold text-foreground">
          {comment.author?.full_name}
        </span>
        {comment.author?.department ? (
          <span>{comment.author.department.name}</span>
        ) : null}
        <Badge
          variant={comment.kind.id === "feedback" ? "default" : "secondary"}
          className="h-6 px-2.5 py-0 text-xs font-semibold"
        >
          {comment.kind.title}
        </Badge>
        <time dateTime={comment.created_at} className="ms-auto">
          {format.dateTime(new Date(comment.created_at), {
            dateStyle: "medium",
            timeStyle: "short",
          })}
          {comment.is_edited ? ` · ${t("edited")}` : ""}
        </time>
      </header>

      {isEditing ? (
        <div className="flex flex-col gap-2">
          <Textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            rows={3}
            className={textareaClassName}
          />
          <div className="flex gap-2">
            <Button
              className={`${primaryButtonClassName} h-9 px-4 text-[13px]`}
              disabled={isSaving || draft.trim() === ""}
              onClick={() => onSave(draft.trim())}
            >
              {t("save")}
            </Button>
            <Button variant="ghost" className={`${ghostButtonClassName} h-9 text-[13px]`} onClick={onCancel}>
              {t("cancel")}
            </Button>
          </div>
        </div>
      ) : (
        <>
          <p className="text-sm break-words whitespace-pre-wrap">{comment.body}</p>
          {comment.can_edit || comment.can_delete ? (
            <div className="flex gap-2">
              {comment.can_edit ? (
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    setDraft(comment.body)
                    onEdit()
                  }}
                >
                  {t("edit")}
                </Button>
              ) : null}
              {comment.can_delete ? (
                <Button size="xs" variant="ghost" onClick={onDelete}>
                  {t("delete")}
                </Button>
              ) : null}
            </div>
          ) : null}
        </>
      )}
    </article>
  )
}

function CommentComposer({
  isSaving,
  onSubmit,
}: {
  isSaving: boolean
  onSubmit: (payload: { body: string; kind: CommentKind }) => Promise<unknown>
}) {
  const t = useTranslations("requests.comments")
  const [body, setBody] = useState("")
  const [kind, setKind] = useState<CommentKind>("comment")

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={async (event) => {
        event.preventDefault()
        if (!body.trim()) return

        if (await onSubmit({ body: body.trim(), kind })) setBody("")
      }}
    >
      <Textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder={t("placeholder")}
        aria-label={t("placeholder")}
        rows={3}
        className={textareaClassName}
      />
      <div className="flex flex-wrap items-center gap-2">
        <div
          className="inline-flex rounded-xl border-[1.5px] border-(--radar-field-border) bg-(--radar-field) p-0.5"
          role="group"
        >
          {(["comment", "feedback"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={kind === option}
              onClick={() => setKind(option)}
              className={cn(
                "h-8 rounded-lg px-3.5 text-xs font-bold transition-colors outline-none focus-visible:ring-4 focus-visible:ring-(--radar-red)/20",
                kind === option
                  ? "bg-(--radar-blue) text-white"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {option === "comment" ? t("kindComment") : t("kindFeedback")}
            </button>
          ))}
        </div>
        <Button
          type="submit"
          className={`${primaryButtonClassName} ms-auto`}
          disabled={isSaving || body.trim() === ""}
        >
          {isSaving ? t("sending") : t("send")}
        </Button>
      </div>
    </form>
  )
}
