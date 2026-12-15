"use client"

import { useEffect, useState } from "react"
import { useFormatter, useTranslations } from "next-intl"
import { Eye, RefreshCw, Search } from "lucide-react"

import { InlineAlert } from "@/components/inline-alert"
import { PaginationBar } from "@/components/pagination-bar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useErrorMessage } from "@/hooks/use-error-message"
import { cn } from "@/lib/utils"
import {
  iconButtonClassName,
  inputClassName,
  selectPopupClassName,
  selectTriggerClassName,
  surfaceClassName,
} from "@/lib/radar-styles"

import { useLogsList } from "../hooks/use-logs-list"
import { LOG_ACTIONS, LOG_REFERENCE_TYPES } from "../types"

import { LogDetailsSheet } from "./log-details-sheet"

const PER_PAGE = 10

const ACTION_VARIANT = {
  create: "secondary",
  delete: "destructive",
  deactivate: "destructive",
  activate: "default",
  update: "outline",
  assign: "outline",
  close: "outline",
  reopen: "outline",
} as const

export function LogsView() {
  const t = useTranslations("logs")
  const format = useFormatter()
  const errorMessage = useErrorMessage()

  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [action, setAction] = useState("all")
  const [referenceType, setReferenceType] = useState("all")
  const [page, setPage] = useState(1)
  const [openId, setOpenId] = useState<string | null>(null)

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 350)

    return () => clearTimeout(timeout)
  }, [searchInput])

  const list = useLogsList({
    page,
    per_page: PER_PAGE,
    search: search || undefined,
    action: action === "all" ? undefined : action,
    reference_type: referenceType === "all" ? undefined : referenceType,
    sort_by: "created_at",
    order_by: "desc",
  })

  const hasFilters = !!(search || action !== "all" || referenceType !== "all")

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 start-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder={t("list.searchPlaceholder")}
            aria-label={t("list.searchPlaceholder")}
            className={cn(inputClassName, "ps-8")}
          />
        </div>

        <Select
          value={action}
          onValueChange={(value) => {
            setAction(value ?? "all")
            setPage(1)
          }}
          items={[
            { value: "all", label: t("list.allActions") },
            ...LOG_ACTIONS.map((item) => ({ value: item, label: t(`actions.${item}`) })),
          ]}
        >
          <SelectTrigger className={cn(selectTriggerClassName, "w-40")} aria-label={t("list.filterAction")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} className={selectPopupClassName}>
            <SelectItem value="all">{t("list.allActions")}</SelectItem>
            {LOG_ACTIONS.map((item) => (
              <SelectItem key={item} value={item}>
                {t(`actions.${item}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={referenceType}
          onValueChange={(value) => {
            setReferenceType(value ?? "all")
            setPage(1)
          }}
          items={[
            { value: "all", label: t("list.allTypes") },
            ...LOG_REFERENCE_TYPES.map((item) => ({
              value: item,
              label: t(`types.${item}`),
            })),
          ]}
        >
          <SelectTrigger className={cn(selectTriggerClassName, "w-48")} aria-label={t("list.filterType")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} className={selectPopupClassName}>
            <SelectItem value="all">{t("list.allTypes")}</SelectItem>
            {LOG_REFERENCE_TYPES.map((item) => (
              <SelectItem key={item} value={item}>
                {t(`types.${item}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          size="icon"
          className={iconButtonClassName}
          onClick={list.refresh}
          aria-label={t("list.refresh")}
          disabled={list.isLoading}
        >
          <RefreshCw className={list.isLoading ? "animate-spin" : undefined} />
        </Button>
      </div>

      {list.error ? (
        <InlineAlert>
          <span>{errorMessage(list.error)}</span>{" "}
          <button type="button" className="font-medium underline" onClick={list.refresh}>
            {t("list.retry")}
          </button>
        </InlineAlert>
      ) : null}

      <div className={cn("overflow-hidden", surfaceClassName)}>
        <Table className="table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[22%]">{t("list.columns.when")}</TableHead>
              <TableHead className="w-[24%]">{t("list.columns.actor")}</TableHead>
              <TableHead className="w-[14%]">{t("list.columns.action")}</TableHead>
              <TableHead className="w-[14%]">{t("list.columns.record")}</TableHead>
              <TableHead>{t("list.columns.subject")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.isLoading && list.logs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  {t("list.loading")}
                </TableCell>
              </TableRow>
            ) : list.logs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  {hasFilters ? t("list.noResults") : t("list.empty")}
                </TableCell>
              </TableRow>
            ) : (
              list.logs.map((log) => {
                const actionId = log.action?.id
                const variant =
                  actionId && actionId in ACTION_VARIANT
                    ? ACTION_VARIANT[actionId as keyof typeof ACTION_VARIANT]
                    : "outline"

                return (
                  <TableRow key={log.id}>
                    <TableCell className="overflow-hidden text-muted-foreground">
                      <span className="block truncate">
                        {format.dateTime(new Date(log.created_at), {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </TableCell>
                    <TableCell className="overflow-hidden">
                      {log.user ? (
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate font-medium">{log.user.full_name}</span>
                          <span dir="ltr" className="truncate text-start text-xs text-muted-foreground">
                            {log.user.email}
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">{t("list.unknownActor")}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={variant}>{log.action?.title ?? "—"}</Badge>
                    </TableCell>
                    <TableCell>{log.reference_type?.title ?? "—"}</TableCell>
                    <TableCell className="overflow-hidden">
                      <div className="flex min-w-0 items-center justify-between gap-2">
                        <span className="min-w-0 truncate">{log.subject ?? "—"}</span>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setOpenId(log.id)}
                          aria-label={t("list.view")}
                          title={t("list.view")}
                        >
                          <Eye />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      <PaginationBar meta={list.meta} disabled={list.isLoading} onPageChange={setPage} />

      <LogDetailsSheet logId={openId} onClose={() => setOpenId(null)} />
    </div>
  )
}
