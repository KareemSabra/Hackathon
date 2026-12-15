"use client"

import { useEffect, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Power,
  PowerOff,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react"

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
import { useAccess } from "@/features/access"
import { useErrorMessage } from "@/hooks/use-error-message"

import { useToggleDepartmentStatus } from "../hooks/use-department-actions"
import { useDepartmentsList } from "../hooks/use-departments-list"
import type { Department } from "../types"

import { DeleteDepartmentDialog } from "./delete-department-dialog"
import { DepartmentFormDialog } from "./department-form-dialog"
import { InlineAlert } from "@/components/inline-alert"
import { cn } from "@/lib/utils"
import {
  iconButtonClassName,
  inputClassName,
  primaryButtonClassName,
  selectPopupClassName,
  selectTriggerClassName,
  smallOutlineButtonClassName,
  surfaceClassName,
} from "@/lib/radar-styles"

const PER_PAGE = 10

type StatusFilter = "all" | "active" | "inactive"

const STATUS_TO_PARAM: Record<StatusFilter, boolean | undefined> = {
  all: undefined,
  active: true,
  inactive: false,
}

type Notice = { tone: "success" | "error"; message: string } | null

/** Departments management: search, filter, paginate, create, edit, (de)activate and delete. */
export function DepartmentsView() {
  const t = useTranslations("departments")
  const locale = useLocale()
  const errorMessage = useErrorMessage()
  // Department heads and users only view; super admins manage.
  const { canManage } = useAccess()

  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<StatusFilter>("all")
  const [page, setPage] = useState(1)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Department | null>(null)
  const [deleting, setDeleting] = useState<Department | null>(null)
  const [notice, setNotice] = useState<Notice>(null)

  // Debounce the search box so typing does not fire a request per key.
  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 350)

    return () => clearTimeout(timeout)
  }, [searchInput])

  const list = useDepartmentsList({
    page,
    per_page: PER_PAGE,
    search: search || undefined,
    is_active: STATUS_TO_PARAM[status],
    sort_by: "created_at",
    order_by: "desc",
  })

  const toggle = useToggleDepartmentStatus()
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(value))

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (department: Department) => {
    setEditing(department)
    setFormOpen(true)
  }

  const handleSaved = () => {
    setNotice({
      tone: "success",
      message: editing ? t("notices.updated") : t("notices.created"),
    })
    setFormOpen(false)
    list.refresh()
  }

  const handleToggle = async (department: Department) => {
    setNotice(null)
    setTogglingId(department.id)
    const response = await toggle.run(department.id, !department.is_active)
    setTogglingId(null)

    if (response) {
      setNotice({ tone: "success", message: response.message })
      list.refresh()
    }
  }

  const meta = list.meta
  const lastPage = meta?.last_page ?? 1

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
          value={status}
          onValueChange={(value) => {
            setStatus((value as StatusFilter) ?? "all")
            setPage(1)
          }}
          items={[
            { value: "all", label: t("list.filterAll") },
            { value: "active", label: t("list.filterActive") },
            { value: "inactive", label: t("list.filterInactive") },
          ]}
        >
          <SelectTrigger className={cn(selectTriggerClassName, "w-40")} aria-label={t("list.filterLabel")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} className={selectPopupClassName}>
            <SelectItem value="all">{t("list.filterAll")}</SelectItem>
            <SelectItem value="active">{t("list.filterActive")}</SelectItem>
            <SelectItem value="inactive">{t("list.filterInactive")}</SelectItem>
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

        {canManage ? (
          <Button className={cn(primaryButtonClassName, "ms-auto")} onClick={openCreate}>
            <Plus data-icon="inline-start" />
            {t("list.create")}
          </Button>
        ) : null}
      </div>

      {toggle.error ? (
        <InlineAlert>{errorMessage(toggle.error)}</InlineAlert>
      ) : notice ? (
        <InlineAlert tone={notice.tone}>{notice.message}</InlineAlert>
      ) : null}

      {list.error ? (
        <InlineAlert>
          <span>{errorMessage(list.error)}</span>{" "}
          <button type="button" className="font-medium underline" onClick={list.refresh}>
            {t("list.retry")}
          </button>
        </InlineAlert>
      ) : null}

      <div className={cn("overflow-hidden", surfaceClassName)}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("list.columns.name")}</TableHead>
              <TableHead>{t("list.columns.head")}</TableHead>
              <TableHead>{t("list.columns.status")}</TableHead>
              <TableHead>{t("list.columns.createdAt")}</TableHead>
              {canManage ? (
                <TableHead className="text-end">{t("list.columns.actions")}</TableHead>
              ) : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.isLoading && list.departments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={canManage ? 5 : 4} className="py-10 text-center text-muted-foreground">
                  {t("list.loading")}
                </TableCell>
              </TableRow>
            ) : list.departments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={canManage ? 5 : 4} className="py-10 text-center text-muted-foreground">
                  {search || status !== "all" ? t("list.noResults") : t("list.empty")}
                </TableCell>
              </TableRow>
            ) : (
              list.departments.map((department) => (
                <TableRow key={department.id}>
                  <TableCell className="font-medium">{department.name}</TableCell>
                  <TableCell>
                    {department.heads.length > 0 ? (
                      <div className="flex flex-col gap-1">
                        {department.heads.map((head) => (
                          <div key={head.id} className="flex flex-col">
                            <span>{head.full_name}</span>
                            <span dir="ltr" className="text-start text-xs text-muted-foreground">
                              {head.email}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">{t("list.noHead")}</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={department.is_active ? "secondary" : "outline"}>
                      {department.is_active ? t("status.active") : t("status.inactive")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(department.created_at)}
                  </TableCell>
                  {canManage ? (
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => openEdit(department)}
                        aria-label={t("actions.edit")}
                        title={t("actions.edit")}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={togglingId === department.id}
                        onClick={() => handleToggle(department)}
                        aria-label={
                          department.is_active ? t("actions.deactivate") : t("actions.activate")
                        }
                        title={
                          department.is_active ? t("actions.deactivate") : t("actions.activate")
                        }
                      >
                        {department.is_active ? <PowerOff /> : <Power />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleting(department)}
                        aria-label={t("actions.delete")}
                        title={t("actions.delete")}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </TableCell>
                  ) : null}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {meta && meta.total > 0 ? (
        <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
          <span>
            {t("list.pageInfo", { page: meta.page, lastPage, total: meta.total })}
          </span>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              className={smallOutlineButtonClassName}
              disabled={!meta.previous_page || list.isLoading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              <ChevronLeft data-icon="inline-start" className="rtl:rotate-180" />
              {t("list.previous")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className={smallOutlineButtonClassName}
              disabled={!meta.next_page || list.isLoading}
              onClick={() => setPage((current) => current + 1)}
            >
              {t("list.next")}
              <ChevronRight data-icon="inline-end" className="rtl:rotate-180" />
            </Button>
          </div>
        </div>
      ) : null}

      <DepartmentFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        department={editing}
        onSaved={handleSaved}
      />

      <DeleteDepartmentDialog
        department={deleting}
        onClose={() => setDeleting(null)}
        onDeleted={(message) => {
          setDeleting(null)
          setNotice({ tone: "success", message })
          // Step back if the last row of the page was removed.
          if (list.departments.length === 1 && page > 1) setPage(page - 1)
          else list.refresh()
        }}
      />
    </div>
  )
}
