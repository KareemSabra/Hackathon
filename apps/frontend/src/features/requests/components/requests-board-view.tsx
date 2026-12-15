"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { Columns3Icon, SearchXIcon, TableIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { PageBanner } from "@/components/page-banner"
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
      <PageBanner
        title={t("title")}
        description={<p>{t("description")}</p>}
        actions={
        <Tabs
          value={tab}
          onValueChange={(value) =>
            router.replace(value === "drafts" ? "/requests?tab=drafts" : "/requests")
          }
        >
          <TabsList className="h-12 gap-1 rounded-xl border border-white/20 bg-white/10 p-1">
            {[
              { value: "board", label: t("tabBoard") },
              { value: "drafts", label: t("tabDrafts") },
            ].map((item) => (
              <TabsTrigger
                key={item.value}
                value={item.value}
                className="h-full rounded-lg px-4 text-sm font-bold text-white/80 hover:text-white data-active:bg-white data-active:text-(--radar-blue) data-active:shadow-sm dark:text-white/80 dark:hover:text-white dark:data-active:border-transparent dark:data-active:bg-white dark:data-active:text-(--radar-blue)"
              >
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        }
      />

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
  // Remounts the filter bar so its search box empties too
  const [filtersKey, setFiltersKey] = useState(0)
  const [selected, setSelected] = useState<RequestBrief | null>(null)
  const [view, setView] = useState<BoardView>("kanban")
  const [mobileStatus, setMobileStatus] = useState<RequestStatus>(
    REQUEST_STATUSES[0]
  )
  const { columns, isLoading, error, loadMore, reload } = useRequestsBoard(
    token,
    filters
  )
  // Without filters the status columns always show, each with its own empty state
  const isFiltered = Object.values(filters).some(Boolean)

  return (
    <>
      <BoardFilters
        key={filtersKey}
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
      ) : isLoading ? (
        view === "table" ? <TableSkeleton /> : <BoardSkeleton />
      ) : isFiltered && columns.every((column) => column.count === 0) ? (
        <NoResults
          onClear={() => {
            setFilters({})
            setFiltersKey((current) => current + 1)
          }}
        />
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
      />
    </>
  )
}

/** Shown when no request matches the filters (an empty board keeps its status columns). */
function NoResults({ onClear }: { onClear: () => void }) {
  const t = useTranslations("requests.filters")
  const tBoard = useTranslations("requests.board")

  return (
    <div
      role="status"
      className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-(--radar-field-border) bg-(--radar-card) px-6 py-16 text-center"
    >
      <span
        aria-hidden
        className="flex size-14 items-center justify-center rounded-full bg-(--radar-chip) text-(--radar-chip-foreground)"
      >
        <SearchXIcon className="size-6" />
      </span>
      <p className="text-lg font-extrabold text-(--radar-heading)">
        {t("noResultsTitle")}
      </p>
      <p className="max-w-md text-sm text-muted-foreground">
        {t("noResultsFiltered")}
      </p>
      <Button
          variant="outline"
          onClick={onClear}
          className={cn(outlineButtonClassName, "mt-1 h-10 px-4 text-[13px]")}
        >
          <XIcon data-icon="inline-start" />
          {tBoard("clearFilters")}
        </Button>
    </div>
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
