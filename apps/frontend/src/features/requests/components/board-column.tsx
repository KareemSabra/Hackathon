"use client"

import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import type { BoardColumnView } from "../hooks/use-requests-board"
import type { RequestBrief } from "../types"

import { RequestCard } from "./request-card"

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
        "w-full shrink-0 flex-col gap-3 rounded-xl bg-muted/50 p-2 md:w-72",
        className
      )}
    >
      <h2 className="flex items-center justify-between gap-2 px-1 text-sm font-semibold">
        <span>{column.status.title}</span>
        <span className="rounded-full bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
          {column.count}
        </span>
      </h2>

      {column.items.length === 0 ? (
        <p className="rounded-lg border border-dashed px-3 py-6 text-center text-xs text-muted-foreground">
          {t("emptyColumn")}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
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
          size="sm"
          disabled={column.isLoadingMore}
          onClick={onLoadMore}
        >
          {column.isLoadingMore ? t("loadingMore") : t("loadMore")}
        </Button>
      ) : null}
    </section>
  )
}
