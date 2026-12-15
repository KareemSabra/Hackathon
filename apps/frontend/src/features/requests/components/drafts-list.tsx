"use client"

import Link from "next/link"
import { useFormatter, useTranslations } from "next-intl"
import { Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useErrorMessage } from "@/hooks/use-error-message"

import { useRequestDrafts } from "../hooks/use-request-drafts"

import { TypeBadge } from "./request-badges"

export function DraftsList({ token }: { token: string | null }) {
  const t = useTranslations("requests.board")
  const format = useFormatter()
  const errorMessage = useErrorMessage()
  const { drafts, isLoading, error, reload, remove } = useRequestDrafts(token, true)

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    )
  }

  if (error) {
    return (
      <p className="text-sm text-destructive">
        {errorMessage(error)}{" "}
        <button type="button" className="font-medium underline" onClick={reload}>
          {t("retry")}
        </button>
      </p>
    )
  }

  if (!drafts || drafts.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("noDrafts")}</p>
  }

  return (
    <ul className="flex max-w-3xl flex-col gap-2">
      {drafts.map((draft) => (
        <li
          key={draft.id}
          className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3"
        >
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="truncate text-sm font-medium">
              {draft.title ?? t("untitledDraft")}
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <TypeBadge type={draft.type} />
              <time dateTime={draft.updated_at ?? draft.created_at}>
                {format.dateTime(new Date(draft.updated_at ?? draft.created_at), {
                  dateStyle: "medium",
                })}
              </time>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            nativeButton={false} render={<Link href={`/requests/${draft.id}/edit`} />}
          >
            {t("continueDraft")}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              if (window.confirm(t("deleteDraftConfirm"))) void remove(draft.id)
            }}
          >
            <Trash2Icon data-icon="inline-start" />
            {t("deleteDraft")}
          </Button>
        </li>
      ))}
    </ul>
  )
}
