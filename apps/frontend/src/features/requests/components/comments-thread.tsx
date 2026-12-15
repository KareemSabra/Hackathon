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
        <p className="text-sm text-destructive">
          {t("loadError")}{" "}
          <button type="button" className="font-medium underline" onClick={thread.reload}>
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
        <p role="alert" className="text-sm text-destructive">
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
    <article className="flex flex-col gap-2 rounded-xl border bg-card p-3">
      <header className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span className="text-sm font-medium text-foreground">
          {comment.author?.full_name}
        </span>
        {comment.author?.department ? (
          <span>{comment.author.department.name}</span>
        ) : null}
        <Badge
          variant={comment.kind.id === "feedback" ? "default" : "secondary"}
          className="h-auto py-0.5"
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
          />
          <div className="flex gap-2">
            <Button
              size="sm"
              disabled={isSaving || draft.trim() === ""}
              onClick={() => onSave(draft.trim())}
            >
              {t("save")}
            </Button>
            <Button size="sm" variant="ghost" onClick={onCancel}>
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
      />
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-lg border p-0.5" role="group">
          {(["comment", "feedback"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={kind === option}
              onClick={() => setKind(option)}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                kind === option
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {option === "comment" ? t("kindComment") : t("kindFeedback")}
            </button>
          ))}
        </div>
        <Button
          type="submit"
          size="sm"
          className="ms-auto"
          disabled={isSaving || body.trim() === ""}
        >
          {isSaving ? t("sending") : t("send")}
        </Button>
      </div>
    </form>
  )
}
