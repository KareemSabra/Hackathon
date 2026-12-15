"use client"

import { useEffect, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import {
  Pencil,
  Plus,
  Power,
  Mail,
  PowerOff,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react"

import { InlineAlert } from "@/components/inline-alert"
import { PaginationBar } from "@/components/pagination-bar"
import { Badge } from "@/components/ui/badge"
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
import { AccessLevelBadge, type AccessLevel, useAccess } from "@/features/access"
import { useAuthSession } from "@/features/auth"
import { useErrorMessage } from "@/hooks/use-error-message"
import { cn } from "@/lib/utils"
import {
  iconButtonClassName,
  inputClassName,
  primaryButtonClassName,
  surfaceClassName,
} from "@/lib/radar-styles"

import { useResendInvitation, useToggleUserStatus } from "../hooks/use-user-actions"
import { useDepartmentOptions } from "../hooks/use-user-options"
import { useUsersList } from "../hooks/use-users-list"
import type { User } from "../types"

import { DeleteUserDialog } from "./delete-user-dialog"
import { OptionSelect } from "./option-select"
import { UserFormDialog } from "./user-form-dialog"

const PER_PAGE = 10

type StatusFilter = "" | "active" | "inactive"

const STATUS_TO_PARAM: Record<StatusFilter, boolean | undefined> = {
  "": undefined,
  active: true,
  inactive: false,
}

type Notice = { tone: "success" | "error"; message: string } | null

/** Users management: search, filter, paginate, create, edit, (de)activate and delete. */
export function UsersView() {
  const t = useTranslations("users")
  const locale = useLocale()
  const errorMessage = useErrorMessage()
  const { session } = useAuthSession()
  const currentUserId = session?.user.id
  const tLevels = useTranslations("access.levels")
  // Department heads and users only view; super admins manage.
  const { canManage } = useAccess()

  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<StatusFilter>("")
  const [departmentId, setDepartmentId] = useState("")
  const [accessLevel, setAccessLevel] = useState<AccessLevel | "">("")
  const [page, setPage] = useState(1)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<User | null>(null)
  const [deleting, setDeleting] = useState<User | null>(null)
  const [notice, setNotice] = useState<Notice>(null)

  const departments = useDepartmentOptions()

  // Debounce the search box so typing does not fire a request per key.
  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 350)

    return () => clearTimeout(timeout)
  }, [searchInput])

  const list = useUsersList({
    page,
    per_page: PER_PAGE,
    search: search || undefined,
    is_active: STATUS_TO_PARAM[status],
    department_id: departmentId || undefined,
    access_level: accessLevel || undefined,
    sort_by: "created_at",
    order_by: "desc",
  })

  const toggle = useToggleUserStatus()
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(value))

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (user: User) => {
    setEditing(user)
    setFormOpen(true)
  }

  const handleSaved = ({ invitationSent }: { invitationSent?: boolean }) => {
    setNotice(
      editing
        ? { tone: "success", message: t("notices.updated") }
        : invitationSent === false
          ? { tone: "error", message: t("notices.createdNoInvitation") }
          : { tone: "success", message: t("notices.created") }
    )
    setFormOpen(false)
    list.refresh()
  }

  const handleToggle = async (user: User) => {
    setNotice(null)
    setTogglingId(user.id)
    const response = await toggle.run(user.id, !user.is_active)
    setTogglingId(null)

    if (response) {
      setNotice({ tone: "success", message: response.message })
      list.refresh()
    }
  }

  const resend = useResendInvitation()
  const [resendingId, setResendingId] = useState<string | null>(null)

  const handleResend = async (user: User) => {
    setNotice(null)
    setResendingId(user.id)
    const response = await resend.run(user.id)
    setResendingId(null)

    if (response) setNotice({ tone: "success", message: response.message })
  }

  const changeFilter = (apply: () => void) => {
    apply()
    setPage(1)
  }

  const hasFilters = !!(search || status || departmentId || accessLevel)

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
          value={status}
          onChange={(value) => changeFilter(() => setStatus(value as StatusFilter))}
          options={[
            { value: "active", label: t("status.active") },
            { value: "inactive", label: t("status.inactive") },
          ]}
          emptyLabel={t("list.allStatuses")}
          placeholder={t("list.allStatuses")}
          aria-label={t("list.filterStatus")}
          className="w-36"
        />

        <OptionSelect
          value={departmentId}
          onChange={(value) => changeFilter(() => setDepartmentId(value))}
          options={departments.options}
          emptyLabel={t("list.allDepartments")}
          placeholder={t("list.allDepartments")}
          aria-label={t("list.filterDepartment")}
          className="w-44"
        />

        <OptionSelect
          value={accessLevel}
          onChange={(value) => changeFilter(() => setAccessLevel(value as AccessLevel | ""))}
          options={(["super_admin", "department_head", "user"] as const).map((level) => ({
            value: level,
            label: tLevels(`${level}.name`),
          }))}
          emptyLabel={t("list.allLevels")}
          placeholder={t("list.allLevels")}
          aria-label={t("list.filterLevel")}
          className="w-44"
        />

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

      {toggle.error || resend.error ? (
        <InlineAlert>{errorMessage(toggle.error ?? resend.error)}</InlineAlert>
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
              <TableHead>{t("list.columns.user")}</TableHead>
              <TableHead>{t("list.columns.level")}</TableHead>
              <TableHead>{t("list.columns.department")}</TableHead>
              <TableHead>{t("list.columns.status")}</TableHead>
              <TableHead>{t("list.columns.createdAt")}</TableHead>
              {canManage ? (
                <TableHead className="text-end">{t("list.columns.actions")}</TableHead>
              ) : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.isLoading && list.users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={canManage ? 6 : 5} className="py-10 text-center text-muted-foreground">
                  {t("list.loading")}
                </TableCell>
              </TableRow>
            ) : list.users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={canManage ? 6 : 5} className="py-10 text-center text-muted-foreground">
                  {hasFilters ? t("list.noResults") : t("list.empty")}
                </TableCell>
              </TableRow>
            ) : (
              list.users.map((user) => {
                const isSelf = user.id === currentUserId

                return (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{user.full_name}</span>
                        <span dir="ltr" className="text-start text-xs text-muted-foreground">
                          {user.email}
                        </span>
                        {user.job_title ? (
                          <span className="text-xs text-muted-foreground">
                            {user.job_title}
                          </span>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell>
                      <AccessLevelBadge level={user.access_level} />
                    </TableCell>
                    <TableCell>
                      {user.department?.name ?? (
                        <span className="text-muted-foreground">
                          {t("list.noDepartment")}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <Badge variant={user.is_active ? "secondary" : "outline"}>
                          {user.is_active ? t("status.active") : t("status.inactive")}
                        </Badge>
                        {!user.is_verified ? (
                          <Badge variant="outline">{t("status.unverified")}</Badge>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(user.created_at)}
                    </TableCell>
                    {canManage ? (
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          disabled={!user.is_editable}
                          onClick={() => openEdit(user)}
                          aria-label={t("actions.edit")}
                          title={t("actions.edit")}
                        >
                          <Pencil />
                        </Button>
                        {/* Users who have not created their password yet can get a new link. */}
                        {!user.is_verified ? (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            disabled={resendingId === user.id || !user.is_active}
                            onClick={() => handleResend(user)}
                            aria-label={t("actions.resendInvitation")}
                            title={t("actions.resendInvitation")}
                          >
                            <Mail />
                          </Button>
                        ) : null}
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          // The backend refuses to deactivate the signed-in user.
                          disabled={
                            togglingId === user.id || (isSelf && user.is_active)
                          }
                          onClick={() => handleToggle(user)}
                          aria-label={
                            user.is_active ? t("actions.deactivate") : t("actions.activate")
                          }
                          title={
                            user.is_active ? t("actions.deactivate") : t("actions.activate")
                          }
                        >
                          {user.is_active ? <PowerOff /> : <Power />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-destructive hover:text-destructive"
                          disabled={!user.is_deletable || isSelf}
                          onClick={() => setDeleting(user)}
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
              })
            )}
          </TableBody>
        </Table>
      </div>

      <PaginationBar meta={list.meta} disabled={list.isLoading} onPageChange={setPage} />

      <UserFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        user={editing}
        onSaved={handleSaved}
      />

      <DeleteUserDialog
        user={deleting}
        onClose={() => setDeleting(null)}
        onDeleted={(message) => {
          setDeleting(null)
          setNotice({ tone: "success", message })
          // Step back if the last row of the page was removed.
          if (list.users.length === 1 && page > 1) setPage(page - 1)
          else list.refresh()
        }}
      />
    </div>
  )
}
