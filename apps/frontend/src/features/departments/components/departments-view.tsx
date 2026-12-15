"use client"

import { useEffect, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react"

import { OptionSelect } from "@/components/option-select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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

import { useDepartmentsList } from "../hooks/use-departments-list"
import type { Department, DepartmentsListParams } from "../types"

import { DeleteDepartmentDialog } from "./delete-department-dialog"
import { DepartmentFormDialog } from "./department-form-dialog"
import { DepartmentRowEditor } from "./department-row-editor"
import { InlineAlert } from "@/components/inline-alert"
import { cn } from "@/lib/utils"
import {
  ghostButtonClassName,
  inputClassName,
  primaryButtonClassName,
  smallOutlineButtonClassName,
  surfaceClassName,
} from "@/lib/radar-styles"

const PER_PAGE = 10

type HeadFilter = "" | "with" | "without"
type SortKey = "newest" | "oldest" | "name_asc" | "name_desc"

const SORTS: Record<SortKey, Pick<DepartmentsListParams, "sort_by" | "order_by">> = {
  newest: { sort_by: "created_at", order_by: "desc" },
  oldest: { sort_by: "created_at", order_by: "asc" },
  name_asc: { sort_by: "name", order_by: "asc" },
  name_desc: { sort_by: "name", order_by: "desc" },
}

type Notice = { tone: "success" | "error"; message: string } | null

/** Departments management: search, paginate, create, edit and delete. */
export function DepartmentsView() {
  const t = useTranslations("departments")
  const locale = useLocale()
  const errorMessage = useErrorMessage()
  // Department heads and users only view; super admins manage.
  const { canManage } = useAccess()

  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [head, setHead] = useState<HeadFilter>("")
  const [sort, setSort] = useState<SortKey>("newest")

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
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
    head: head || undefined,
    ...SORTS[sort],
  })

  const hasFilters = !!(searchInput || head || sort !== "newest")
  const clearFilters = () => {
    setSearchInput("")
    setSearch("")
    setHead("")
    setSort("newest")
    setPage(1)
  }

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(value))

  const openCreate = () => {
    setEditingId(null)
    setFormOpen(true)
  }

  const handleCreated = () => {
    setNotice({ tone: "success", message: t("notices.created") })
    setFormOpen(false)
    list.refresh()
  }

  // Editing happens in the row itself.
  const handleUpdated = () => {
    setNotice({ tone: "success", message: t("notices.updated") })
    setEditingId(null)
    list.refresh()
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

        <OptionSelect
          value={head}
          onChange={(value) => {
            setHead(value as HeadFilter)
            setPage(1)
          }}
          options={[
            { value: "with", label: t("filters.withHead"), hint: t("filters.withHeadHint") },
            { value: "without", label: t("filters.withoutHead"), hint: t("filters.withoutHeadHint") },
          ]}
          emptyLabel={t("filters.allHeads")}
          placeholder={t("filters.allHeads")}
          aria-label={t("filters.headLabel")}
          variant="filter"
          className="w-full sm:w-auto sm:min-w-44 sm:max-w-64"
        />

        <OptionSelect
          value={sort === "newest" ? "" : sort}
          onChange={(value) => {
            setSort((value || "newest") as SortKey)
            setPage(1)
          }}
          options={[
            { value: "oldest", label: t("filters.sort.oldest") },
            { value: "name_asc", label: t("filters.sort.name_asc") },
            { value: "name_desc", label: t("filters.sort.name_desc") },
          ]}
          emptyLabel={t("filters.sort.newest")}
          placeholder={t("filters.sort.newest")}
          aria-label={t("filters.sortLabel")}
          variant="filter"
          className="w-full sm:w-auto sm:min-w-40 sm:max-w-56"
        />

        {hasFilters ? (
          <Button variant="ghost" className={ghostButtonClassName} onClick={clearFilters}>
            <X data-icon="inline-start" />
            {t("filters.clear")}
          </Button>
        ) : null}

        {canManage ? (
          <Button className={cn(primaryButtonClassName, "ms-auto")} onClick={openCreate}>
            <Plus data-icon="inline-start" />
            {t("list.create")}
          </Button>
        ) : null}
      </div>

      {notice ? (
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
              <TableHead>{t("list.columns.createdAt")}</TableHead>
              {canManage ? (
                <TableHead className="text-end">{t("list.columns.actions")}</TableHead>
              ) : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.isLoading && list.departments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={canManage ? 4 : 3} className="py-10 text-center text-muted-foreground">
                  {t("list.loading")}
                </TableCell>
              </TableRow>
            ) : list.departments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={canManage ? 4 : 3} className="py-10 text-center text-muted-foreground">
                  {search || head ? t("list.noResults") : t("list.empty")}
                </TableCell>
              </TableRow>
            ) : (
              list.departments.map((department) =>
                editingId === department.id ? (
                  <DepartmentRowEditor
                    key={department.id}
                    department={department}
                    createdAt={formatDate(department.created_at)}
                    onCancel={() => setEditingId(null)}
                    onSaved={handleUpdated}
                  />
                ) : (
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
                  <TableCell className="text-muted-foreground">
                    {formatDate(department.created_at)}
                  </TableCell>
                  {canManage ? (
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => {
                          setNotice(null)
                          setEditingId(department.id)
                        }}
                        aria-label={t("actions.edit")}
                        title={t("actions.edit")}
                      >
                        <Pencil />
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
                )
              )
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
        department={null}
        onSaved={handleCreated}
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
