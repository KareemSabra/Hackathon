"use client"

import { useEffect, useState } from "react"
import { useFormatter, useTranslations } from "next-intl"
import { Eye, Search } from "lucide-react"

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
import { AccessRestricted, useAccess } from "@/features/access"
import { useErrorMessage } from "@/hooks/use-error-message"
import { cn } from "@/lib/utils"
import {
  inputClassName,
  selectPopupClassName,
  selectTriggerClassName,
  surfaceClassName,
} from "@/lib/radar-styles"

import { useLogsList } from "../hooks/use-logs-list"
import { LOG_ACTIONS, LOG_REFERENCE_TYPES } from "../types"
import { recordName, shortId } from "../utils"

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

/**
 * Filter selects size to their longest option (instead of clipping it to the trigger width);
 * an option longer than the popup wraps onto a second line.
 */
const filterTriggerClassName = cn(selectTriggerClassName, "w-auto min-w-40 max-w-full")
const filterPopupClassName = cn(
  selectPopupClassName,
  "w-auto min-w-(--anchor-width) max-w-[min(20rem,var(--available-width))] [&_[data-slot=select-item]>span]:whitespace-normal"
)

/** Super admins see every entry, department heads those about their departments, users none. */
export function LogsView() {
  const tAccess = useTranslations("access")
  const { level, isLoading } = useAccess()

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">{tAccess("loading")}</p>
  }

  if (level !== "super_admin" && level !== "department_head") {
    return <AccessRestricted />
  }

  return <LogsList scoped={level === "department_head"} />
}

/** Roles and their permissions are not part of any department, so department heads never see them. */
const SUPER_ADMIN_ONLY_TYPES = ["role", "role_permission"]

function LogsList({ scoped }: { scoped: boolean }) {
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

  const actionItems = [
    { value: "all", label: t("list.allActions") },
    ...LOG_ACTIONS.map((item) => ({ value: item, label: t(`actions.${item}`) })),
  ]
  const typeItems = [
    { value: "all", label: t("list.allTypes") },
    ...LOG_REFERENCE_TYPES.filter(
      (item) => !scoped || !SUPER_ADMIN_ONLY_TYPES.includes(item)
    ).map((item) => ({ value: item, label: t(`types.${item}`) })),
  ]

  return (
    <div className="flex flex-col gap-4">
      {scoped ? (
        <p className="text-sm text-muted-foreground">{t("list.departmentHeadScope")}</p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder={t("list.searchPlaceholder")}
            aria-label={t("list.searchLabel")}
            title={t("list.searchHint")}
            className={cn(inputClassName, "ps-9")}
          />
        </div>

        <Select
          value={action}
          onValueChange={(value) => {
            setAction(value ?? "all")
            setPage(1)
          }}
          items={actionItems}
        >
          <SelectTrigger className={filterTriggerClassName} aria-label={t("list.filterAction")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} className={filterPopupClassName}>
            {actionItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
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
          items={typeItems}
        >
          <SelectTrigger className={filterTriggerClassName} aria-label={t("list.filterType")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} className={filterPopupClassName}>
            {typeItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {list.error ? (
        <InlineAlert>
          <span>{errorMessage(list.error)}</span>{" "}
          <button type="button" className="font-medium underline" onClick={list.refresh}>
            {t("list.retry")}
          </button>
        </InlineAlert>
      ) : null}

      <div className={cn("overflow-x-auto", surfaceClassName)}>
        <Table className="min-w-[760px] table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[18%]">{t("list.columns.when")}</TableHead>
              <TableHead className="w-[24%]">{t("list.columns.actor")}</TableHead>
              <TableHead className="w-[13%]">{t("list.columns.action")}</TableHead>
              <TableHead>{t("list.columns.record")}</TableHead>
              <TableHead className="w-14">
                <span className="sr-only">{t("list.view")}</span>
              </TableHead>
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
                const name = recordName(log)

                return (
                  <TableRow
                    key={log.id}
                    className="cursor-pointer"
                    onClick={() => setOpenId(log.id)}
                  >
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
                          <span className="truncate font-medium" title={log.user.full_name}>
                            {log.user.full_name}
                          </span>
                          <span
                            dir="ltr"
                            className="truncate text-start text-xs text-muted-foreground"
                            title={log.user.email}
                          >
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
                    <TableCell className="overflow-hidden">
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="truncate font-medium" title={name ?? undefined}>
                          {name ?? t("list.unnamedRecord")}
                        </span>
                        <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                          <span className="shrink-0 rounded-md bg-(--radar-chip) px-1.5 py-px font-semibold text-(--radar-chip-foreground)">
                            {log.reference_type?.title ?? "—"}
                          </span>
                          {log.record.id ? (
                            <bdi
                              dir="ltr"
                              className="truncate font-mono"
                              title={log.record.id}
                            >
                              #{shortId(log.record.id)}
                            </bdi>
                          ) : null}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={(event) => {
                          event.stopPropagation()
                          setOpenId(log.id)
                        }}
                        aria-label={t("list.view")}
                        title={t("list.view")}
                      >
                        <Eye />
                      </Button>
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
