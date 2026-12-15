"use client"

import Link from "next/link"
import { useFormatter, useTranslations } from "next-intl"
import { FileTextIcon, PencilLineIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useErrorMessage } from "@/hooks/use-error-message"
import { cn } from "@/lib/utils"

import { useRequestDrafts } from "../hooks/use-request-drafts"

import { errorAlertClassName, surfaceClassName } from "./radar-styles"
import { TypeBadge } from "./request-badges"

export function DraftsList({ token }: { token: string | null }) {
  const t = useTranslations("requests.board")
  const format = useFormatter()
  const errorMessage = useErrorMessage()
  const { drafts, isLoading, error, reload, remove } = useRequestDrafts(token, true)

  if (isLoading) {
    return (
      <div className="flex max-w-3xl flex-col gap-3">
        <Skeleton className="h-20 w-full rounded-2xl bg-(--radar-card)/70" />
        <Skeleton className="h-20 w-full rounded-2xl bg-(--radar-card)/70" />
      </div>
    )
  }

  if (error) {
    return (
      <p role="alert" className={cn(errorAlertClassName, "max-w-3xl")}>
        <span>
          {errorMessage(error)}{" "}
          <button type="button" className="font-bold underline" onClick={reload}>
            {t("retry")}
          </button>
        </span>
      </p>
    )
  }

  if (!drafts || drafts.length === 0) {
    return (
      <div className="flex max-w-3xl flex-col items-center gap-3 rounded-2xl border-[1.5px] border-dashed border-(--radar-field-border) px-6 py-14 text-center">
        <span
          aria-hidden
          className="flex size-12 items-center justify-center rounded-2xl bg-(--radar-chip) text-(--radar-chip-foreground)"
        >
          <FileTextIcon className="size-6" />
        </span>
        <p className="text-[15px] font-semibold text-muted-foreground">
          {t("noDrafts")}
        </p>
      </div>
    )
  }

  return (
    <ul className="flex max-w-3xl flex-col gap-3">
      {drafts.map((draft) => (
        <li
          key={draft.id}
          className={cn(
            "flex flex-wrap items-center gap-3 p-4 transition-shadow hover:shadow-md",
            surfaceClassName
          )}
        >
          <span
            aria-hidden
            className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-(--radar-chip) text-(--radar-chip-foreground)"
          >
            <FileTextIcon className="size-5" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <p className="truncate text-[15px] font-bold">
              {draft.title ?? t("untitledDraft")}
            </p>
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <TypeBadge type={draft.type} />
              <time dateTime={draft.updated_at ?? draft.created_at}>
                {format.dateTime(new Date(draft.updated_at ?? draft.created_at), {
                  dateStyle: "medium",
                })}
              </time>
            </div>
          </div>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={`/requests/${draft.id}/edit`} />}
            className="h-10 gap-2 rounded-xl border-[1.5px] border-(--radar-field-border) bg-(--radar-card) px-4 text-[13px] font-bold text-(--radar-heading) hover:bg-muted dark:bg-(--radar-card) dark:hover:bg-muted"
          >
            <PencilLineIcon data-icon="inline-start" />
            {t("continueDraft")}
          </Button>
          <Button
            variant="ghost"
            className="h-10 gap-2 rounded-xl px-3 text-[13px] font-semibold text-muted-foreground hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/20"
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
