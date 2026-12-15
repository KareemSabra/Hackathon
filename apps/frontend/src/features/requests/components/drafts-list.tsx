"use client"

import { useState } from "react"
import Link from "next/link"
import { useFormatter, useTranslations } from "next-intl"
import {
  ClockIcon,
  FileTextIcon,
  LayersIcon,
  PencilLineIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useErrorMessage } from "@/hooks/use-error-message"
import { cn } from "@/lib/utils"

import { useRequestDrafts } from "../hooks/use-request-drafts"
import type { RequestBrief } from "../types"

import {
  errorAlertClassName,
  outlineButtonClassName,
  primaryButtonClassName,
  surfaceClassName,
} from "./radar-styles"
import { ImpactBadge, TypeBadge } from "./request-badges"

/** "My drafts" tab: unfinished requests as cards, with continue and delete. */
export function DraftsList({ token }: { token: string | null }) {
  const t = useTranslations("requests.drafts")
  const tBoard = useTranslations("requests.board")
  const errorMessage = useErrorMessage()
  const { drafts, isLoading, error, reload, remove } = useRequestDrafts(token, true)
  const [deleting, setDeleting] = useState<RequestBrief | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <Skeleton key={item} className="h-44 w-full rounded-2xl bg-(--radar-card)/70" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <p role="alert" className={errorAlertClassName}>
        <span>
          {errorMessage(error)}{" "}
          <button type="button" className="font-bold underline" onClick={reload}>
            {tBoard("retry")}
          </button>
        </span>
      </p>
    )
  }

  if (!drafts || drafts.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border-[1.5px] border-dashed border-(--radar-field-border) bg-(--radar-card) px-6 py-16 text-center">
        <span
          aria-hidden
          className="flex size-14 items-center justify-center rounded-full bg-(--radar-chip) text-(--radar-chip-foreground)"
        >
          <FileTextIcon className="size-6" />
        </span>
        <p className="text-lg font-extrabold text-(--radar-heading)">{t("emptyTitle")}</p>
        <p className="max-w-md text-sm text-muted-foreground">{t("emptyDescription")}</p>
        <Button
          nativeButton={false}
          render={<Link href="/requests/new" />}
          className={cn(primaryButtonClassName, "mt-1")}
        >
          <PlusIcon data-icon="inline-start" />
          {t("startRequest")}
        </Button>
      </div>
    )
  }

  async function confirmDelete() {
    if (!deleting) return

    setIsDeleting(true)
    await remove(deleting.id)
    setIsDeleting(false)
    setDeleting(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-muted-foreground">
          {t("count", { count: drafts.length })}
        </p>
        <p className="text-xs text-muted-foreground">{t("hint")}</p>
      </div>

      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {drafts.map((draft) => (
          <li key={draft.id}>
            <DraftCard draft={draft} onDelete={() => setDeleting(draft)} />
          </li>
        ))}
      </ul>

      <AlertDialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleting(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("deleteTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteDescription", {
                title: deleting?.title ?? tBoard("untitledDraft"),
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className={outlineButtonClassName} disabled={isDeleting}>
              {t("cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="h-11 rounded-xl px-5 text-sm font-bold"
              disabled={isDeleting}
              onClick={() => void confirmDelete()}
            >
              {isDeleting ? t("deleting") : t("confirmDelete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function DraftCard({ draft, onDelete }: { draft: RequestBrief; onDelete: () => void }) {
  const t = useTranslations("requests.drafts")
  const tBoard = useTranslations("requests.board")
  const format = useFormatter()
  const edited = new Date(draft.updated_at ?? draft.created_at)
  const isDefect = draft.type.id === "defect"

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col gap-4 overflow-hidden p-5 transition-shadow hover:shadow-md",
        surfaceClassName
      )}
    >
      {/* Type stripe: red for defects, blue for features */}
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-0 start-0 w-1",
          isDefect ? "bg-(--radar-red)" : "bg-(--radar-blue)"
        )}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <TypeBadge type={draft.type} />
          {draft.business_impact ? <ImpactBadge impact={draft.business_impact} /> : null}
        </div>
        <span className="shrink-0 rounded-full border border-dashed border-(--radar-field-border) px-2 py-0.5 text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
          {t("badge")}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <h3
          className={cn(
            "line-clamp-2 text-[17px] leading-snug font-extrabold text-(--radar-heading)",
            !draft.title && "text-muted-foreground italic"
          )}
        >
          <Link
            href={`/requests/${draft.id}/edit`}
            className="outline-none after:absolute after:inset-0 focus-visible:underline"
          >
            {draft.title ?? tBoard("untitledDraft")}
          </Link>
        </h3>
        <dl className="flex flex-col gap-1.5 text-[13px] text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <LayersIcon aria-hidden className="size-3.5 shrink-0" />
            <dt className="sr-only">{t("module")}</dt>
            <dd className="truncate">
              {draft.module
                ? draft.module_other
                  ? `${draft.module.title} (${draft.module_other})`
                  : draft.module.title
                : t("noModule")}
            </dd>
          </div>
          <div className="flex items-center gap-1.5">
            <ClockIcon aria-hidden className="size-3.5 shrink-0" />
            <dt className="sr-only">{t("lastEdited")}</dt>
            <dd>
              <time
                dateTime={edited.toISOString()}
                title={format.dateTime(edited, { dateStyle: "medium", timeStyle: "short" })}
              >
                {t("editedAgo", { time: format.relativeTime(edited) })}
              </time>
            </dd>
          </div>
        </dl>
      </div>

      {/* Above the card-wide link so both buttons stay clickable */}
      <div className="relative z-10 flex items-center gap-2 border-t border-border pt-4">
        <Button
          nativeButton={false}
          render={<Link href={`/requests/${draft.id}/edit`} />}
          className={cn(primaryButtonClassName, "h-10 flex-1 text-[13px]")}
        >
          <PencilLineIcon data-icon="inline-start" />
          {tBoard("continueDraft")}
        </Button>
        <Button
          variant="ghost"
          onClick={onDelete}
          aria-label={t("deleteLabel", { title: draft.title ?? tBoard("untitledDraft") })}
          title={tBoard("deleteDraft")}
          className="size-10 rounded-xl p-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/20"
        >
          <Trash2Icon />
        </Button>
      </div>
    </article>
  )
}
