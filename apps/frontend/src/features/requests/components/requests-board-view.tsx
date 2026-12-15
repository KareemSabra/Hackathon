"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { Columns3Icon, TableIcon } from "lucide-react"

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
import {
  errorAlertClassName,
  outlineButtonClassName,
  pageTitleClassName,
} from "./radar-styles"
import { RequestQuickView } from "./request-quick-view"
import { RequestsTable } from "./requests-table"
import { STATUS_DOT_STYLES } from "./request-badges"

export type BoardTab = "board" | "drafts"

type BoardView = "kanban" | "table"

export function RequestsBoardView({ tab }: { tab: BoardTab }) {
  const t = useTranslations("requests.board")
  const router = useRouter()
  const { token, user } = useSessionToken()

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex max-w-2xl flex-col gap-2">
          <h1 className={pageTitleClassName}>{t("title")}</h1>
          <p className="text-[15px] leading-[1.55] text-muted-foreground">
            {t("description")}
          </p>
        </div>

        <Tabs
          value={tab}
          onValueChange={(value) =>
            router.replace(value === "drafts" ? "/requests?tab=drafts" : "/requests")
          }
        >
          <TabsList className="h-12 gap-1 rounded-xl border border-border bg-(--radar-card) p-1 shadow-sm">
            {[
              { value: "board", label: t("tabBoard") },
              { value: "drafts", label: t("tabDrafts") },
            ].map((item) => (
              <TabsTrigger
                key={item.value}
                value={item.value}
                className="h-full rounded-lg px-4 text-sm font-bold text-muted-foreground hover:text-foreground data-active:bg-(--radar-blue) data-active:text-white data-active:shadow-sm dark:data-active:border-transparent dark:data-active:bg-(--radar-blue) dark:data-active:text-white"
              >
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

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
  const [view, setView] = useState<BoardView>("kanban")
  const [mobileStatus, setMobileStatus] = useState<RequestStatus>(
    REQUEST_STATUSES[0]
  )
  const { columns, isLoading, error, loadMore, reload } = useRequestsBoard(
    token,
    filters
  )

  return (
    <>
      <BoardFilters
        filters={filters}
        onChange={setFilters}
        showScope={showScope}
        actions={<ViewSwitcher value={view} onChange={setView} />}
      />

      {error ? (
        <div role="alert" className={cn(errorAlertClassName, "flex-col items-start")}>
          <p className="font-semibold">
            {t("loadError")} {errorMessage(error)}
          </p>
          <Button
            variant="outline"
            onClick={reload}
            className={cn(outlineButtonClassName, "h-9 px-4 text-[13px]")}
          >
            {t("retry")}
          </Button>
        </div>
      ) : isLoading || columns.length === 0 ? (
        view === "table" ? <TableSkeleton /> : <BoardSkeleton />
      ) : view === "table" ? (
        <RequestsTable
          columns={columns}
          activeId={selected?.id ?? null}
          onOpen={setSelected}
          onLoadMore={loadMore}
        />
      ) : (
        <>
          <div
            role="tablist"
            aria-label={t("statusTabs")}
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:hidden"
          >
            {columns.map((column) => {
              const active = mobileStatus === column.status.id

              return (
                <button
                  key={column.status.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMobileStatus(column.status.id)}
                  className={cn(
                    "flex h-10 shrink-0 items-center gap-2 rounded-full border-[1.5px] px-4 text-[13px] font-bold whitespace-nowrap transition-colors outline-none focus-visible:ring-4 focus-visible:ring-(--radar-red)/20",
                    active
                      ? "border-(--radar-blue) bg-(--radar-blue) text-white"
                      : "border-(--radar-field-border) bg-(--radar-card) text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "size-2 rounded-full",
                      STATUS_DOT_STYLES[column.status.id]
                    )}
                  />
                  {column.status.title}
                  <span className="tabular-nums opacity-80">{column.count}</span>
                </button>
              )
            })}
          </div>

          <div className="-mx-4 flex flex-1 items-start gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0">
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
        onDecided={() => {
          setSelected(null)
          reload()
        }}
      />
    </>
  )
}

function ViewSwitcher({
  value,
  onChange,
}: {
  value: BoardView
  onChange: (view: BoardView) => void
}) {
  const t = useTranslations("requests.board")

  const items = [
    { value: "kanban", label: t("viewKanban"), Icon: Columns3Icon },
    { value: "table", label: t("viewTable"), Icon: TableIcon },
  ] as const

  return (
    <div
      role="group"
      aria-label={t("viewLabel")}
      className="flex h-10 items-center gap-1 rounded-xl border border-border bg-(--radar-card) p-1"
    >
      {items.map(({ value: item, label, Icon }) => (
        <button
          key={item}
          type="button"
          aria-pressed={value === item}
          onClick={() => onChange(item)}
          className={cn(
            "flex h-full items-center gap-1.5 rounded-lg px-3 text-[13px] font-bold transition-colors outline-none focus-visible:ring-4 focus-visible:ring-(--radar-red)/20",
            value === item
              ? "bg-(--radar-blue) text-white shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Icon aria-hidden className="size-4" />
          {label}
        </button>
      ))}
    </div>
  )
}

function TableSkeleton() {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-border bg-(--radar-card) p-3">
      {[0, 1, 2, 3, 4, 5].map((row) => (
        <Skeleton key={row} className="h-12 w-full rounded-lg" />
      ))}
    </div>
  )
}

function BoardSkeleton() {
  return (
    <div className="flex items-start gap-4 overflow-hidden">
      {[0, 1, 2, 3].map((column) => (
        <div
          key={column}
          className="flex w-full shrink-0 flex-col gap-3 rounded-2xl bg-(--radar-column) p-3 md:w-[300px]"
        >
          <Skeleton className="h-6 w-1/2 bg-(--radar-card)/70" />
          <Skeleton className="h-32 w-full rounded-2xl bg-(--radar-card)/70" />
          <Skeleton className="h-32 w-full rounded-2xl bg-(--radar-card)/70" />
        </div>
      ))}
    </div>
  )
}
