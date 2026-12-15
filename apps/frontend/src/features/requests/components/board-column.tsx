"use client"

import { useTranslations } from "next-intl"
import { InboxIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import type { BoardColumnView } from "../hooks/use-requests-board"
import type { RequestBrief } from "../types"

import { RequestCard } from "./request-card"
import { STATUS_DOT_STYLES } from "./request-badges"

type BoardColumnProps = {
  column: BoardColumnView
  onOpen: (request: RequestBrief) => void
  onLoadMore: () => void
  activeId: string | null
  className?: string
}

export function BoardColumn({
  column,
  onOpen,
  onLoadMore,
  activeId,
  className,
}: BoardColumnProps) {
  const t = useTranslations("requests.board")

  return (
    <section
      aria-label={column.status.title}
      className={cn(
        "w-full shrink-0 flex-col gap-3 rounded-2xl border border-border/60 bg-(--radar-column) p-3 md:w-[300px]",
        className
      )}
    >
      <h2 className="flex items-center justify-between gap-2 px-1 pt-0.5">
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden
            className={cn(
              "size-2.5 shrink-0 rounded-full",
              STATUS_DOT_STYLES[column.status.id]
            )}
          />
          <span className="truncate text-sm font-extrabold text-(--radar-heading)">
            {column.status.title}
          </span>
        </span>
        <span className="min-w-7 rounded-full border border-border bg-(--radar-card) px-2 py-0.5 text-center text-xs font-bold text-(--radar-heading) tabular-nums">
          {column.count}
        </span>
      </h2>

      {column.items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border-[1.5px] border-dashed border-(--radar-field-border) px-3 py-8 text-center text-xs font-medium text-muted-foreground">
          <InboxIcon aria-hidden className="size-5 opacity-60" />
          {t("emptyColumn")}
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {column.items.map((request) => (
            <li key={request.id}>
              <RequestCard
                request={request}
                onOpen={onOpen}
                active={request.id === activeId}
              />
            </li>
          ))}
        </ul>
      )}

      {column.has_more ? (
        <Button
          variant="ghost"
          disabled={column.isLoadingMore}
          onClick={onLoadMore}
          className="h-10 rounded-xl text-[13px] font-bold text-(--radar-heading) hover:bg-(--radar-card)/70"
        >
          {column.isLoadingMore ? t("loadingMore") : t("loadMore")}
        </Button>
      ) : null}
    </section>
  )
}
