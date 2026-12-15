"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useErrorMessage } from "@/hooks/use-error-message"
import { cn } from "@/lib/utils"

import { REQUEST_STATUSES } from "../constants"
import { useRequestsBoard } from "../hooks/use-requests-board"
import { useSessionToken } from "../hooks/use-session-token"
import type { RequestBrief, RequestFilters, RequestStatus } from "../types"

import { BoardColumn } from "./board-column"
import { BoardFilters } from "./board-filters"
import { DraftsList } from "./drafts-list"
import { RequestQuickView } from "./request-quick-view"

export type BoardTab = "board" | "drafts"

export function RequestsBoardView({ tab }: { tab: BoardTab }) {
  const t = useTranslations("requests.board")
  const router = useRouter()
  const { token, user } = useSessionToken()

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("description")}</p>
      </div>

      <Tabs
        value={tab}
        onValueChange={(value) =>
          router.replace(value === "drafts" ? "/requests?tab=drafts" : "/requests")
        }
      >
        <TabsList>
          <TabsTrigger value="board">{t("tabBoard")}</TabsTrigger>
          <TabsTrigger value="drafts">{t("tabDrafts")}</TabsTrigger>
        </TabsList>
      </Tabs>

      {tab === "drafts" ? (
        <DraftsList token={token} />
      ) : (
        <Board token={token} showScope={!!user?.is_hod} />
      )}
    </div>
  )
}

function Board({ token, showScope }: { token: string | null; showScope: boolean }) {
  const t = useTranslations("requests.board")
  const errorMessage = useErrorMessage()
  const [filters, setFilters] = useState<RequestFilters>({})
  const [selected, setSelected] = useState<RequestBrief | null>(null)
  const [mobileStatus, setMobileStatus] = useState<RequestStatus>(
    REQUEST_STATUSES[0]
  )
  const { columns, isLoading, error, loadMore, reload } = useRequestsBoard(
    token,
    filters
  )

  return (
    <>
      <BoardFilters filters={filters} onChange={setFilters} showScope={showScope} />

      {error ? (
        <div className="flex flex-col items-start gap-2 text-sm text-destructive">
          <p>{t("loadError")} {errorMessage(error)}</p>
          <Button variant="outline" size="sm" onClick={reload}>
            {t("retry")}
          </Button>
        </div>
      ) : isLoading || columns.length === 0 ? (
        <BoardSkeleton />
      ) : (
        <>
          <div
            role="tablist"
            aria-label={t("statusTabs")}
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:hidden"
          >
            {columns.map((column) => (
              <button
                key={column.status.id}
                type="button"
                role="tab"
                aria-selected={mobileStatus === column.status.id}
                onClick={() => setMobileStatus(column.status.id)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors",
                  mobileStatus === column.status.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground"
                )}
              >
                {column.status.title}
                <span className="tabular-nums opacity-80">{column.count}</span>
              </button>
            ))}
          </div>

          <div className="-mx-4 flex flex-1 items-start gap-3 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0">
            {columns.map((column) => (
              <BoardColumn
                key={column.status.id}
                column={column}
                activeId={selected?.id ?? null}
                onOpen={setSelected}
                onLoadMore={() => loadMore(column.status.id)}
                className={
                  mobileStatus === column.status.id ? "flex" : "hidden md:flex"
                }
              />
            ))}
          </div>
        </>
      )}

      <RequestQuickView
        token={token}
        request={selected}
        onClose={() => setSelected(null)}
      />
    </>
  )
}

function BoardSkeleton() {
  return (
    <div className="flex items-start gap-3 overflow-hidden">
      {[0, 1, 2, 3].map((column) => (
        <div key={column} className="flex w-full shrink-0 flex-col gap-2 md:w-72">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ))}
    </div>
  )
}
