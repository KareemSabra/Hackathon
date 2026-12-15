"use client"

import { useEffect, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Lock, RefreshCw, Search, ShieldCheck, User, UsersRound } from "lucide-react"

import { InlineAlert } from "@/components/inline-alert"
import { PaginationBar } from "@/components/pagination-bar"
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
import {
  iconButtonClassName,
  inputClassName,
  outlineButtonClassName,
  sectionTitleClassName,
  selectPopupClassName,
  selectTriggerClassName,
  surfaceClassName,
} from "@/lib/radar-styles"
import { cn } from "@/lib/utils"

import { useAccessOverview, useLevelUsers, type LevelUser } from "../hooks/use-permissions-data"
import { ACCESS_LEVELS, type AccessLevel } from "../types"

import { AccessLevelBadge } from "./access-level-badge"
import { useAccess } from "./access-provider"
import { ChangeLevelDialog } from "./change-level-dialog"

const LEVEL_ICONS = {
  super_admin: ShieldCheck,
  department_head: UsersRound,
  user: User,
} satisfies Record<AccessLevel, unknown>

const ALL = "all"

type MatrixValue = "manage" | "all" | "departments" | "own" | "none"

/** What each access level may see per area; mirrors the scoping done by the API (`AccessService`). */
const ACCESS_MATRIX: ({
  feature: "users" | "departments" | "requests" | "slaOverview" | "slaSettings" | "auditLogs"
} & Record<AccessLevel, MatrixValue>)[] = [
  { feature: "users", super_admin: "manage", department_head: "departments", user: "own" },
  { feature: "departments", super_admin: "manage", department_head: "departments", user: "own" },
  { feature: "requests", super_admin: "manage", department_head: "departments", user: "own" },
  { feature: "slaOverview", super_admin: "all", department_head: "departments", user: "none" },
  { feature: "slaSettings", super_admin: "manage", department_head: "none", user: "none" },
  { feature: "auditLogs", super_admin: "all", department_head: "departments", user: "none" },
]

/** Super admins see who is at each access level and change it. */
export function PermissionsView() {
  const t = useTranslations("access")
  const { isSuperAdmin, isLoading, access, refresh: refreshAccess } = useAccess()

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">{t("loading")}</p>
  }

  if (!isSuperAdmin) {
    return (
      <div className={cn("flex flex-col items-center gap-3 p-10 text-center", surfaceClassName)}>
        <Lock className="size-8 text-muted-foreground" aria-hidden />
        <p className="font-semibold">{t("forbidden.title")}</p>
        <p className="text-sm text-muted-foreground">{t("forbidden.description")}</p>
      </div>
    )
  }

  return <PermissionsManager currentUserId={access?.user_id} onSelfChanged={refreshAccess} />
}

function PermissionsManager({
  currentUserId,
  onSelfChanged,
}: {
  currentUserId?: string
  onSelfChanged: () => void
}) {
  const t = useTranslations("access")
  const locale = useLocale()
  const separator = locale === "ar" ? "، " : ", "
  const errorMessage = useErrorMessage()
  const overview = useAccessOverview()

  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [level, setLevel] = useState<AccessLevel | typeof ALL>(ALL)
  const [page, setPage] = useState(1)
  const [changing, setChanging] = useState<LevelUser | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 350)

    return () => clearTimeout(timeout)
  }, [searchInput])

  const list = useLevelUsers({
    page,
    search: search || undefined,
    access_level: level === ALL ? undefined : level,
  })

  const departmentNames = new Map(
    (overview.data?.departments ?? []).map((department) => [department.id, department.name])
  )

  const refreshAll = () => {
    overview.refresh()
    list.refresh()
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Levels */}
      <section className="grid gap-3 md:grid-cols-3">
        {ACCESS_LEVELS.map((option) => {
          const Icon = LEVEL_ICONS[option]

          return (
            <div key={option} className={cn("flex flex-col gap-2 p-5", surfaceClassName)}>
              <div className="flex items-center justify-between gap-2">
                <AccessLevelBadge level={option} />
                <Icon className="size-5 text-muted-foreground" aria-hidden />
              </div>
              <p className="text-3xl font-extrabold text-(--radar-heading)">
                {overview.data ? overview.data.counts[option] : "–"}
              </p>
              <p className="text-sm text-muted-foreground">
                {t(`levels.${option}.description`)}
              </p>
            </div>
          )
        })}
      </section>

      {/* What each level can see */}
      <section className="flex flex-col gap-3">
        <h2 className={sectionTitleClassName}>{t("matrix.title")}</h2>
        <p className="text-sm text-muted-foreground">{t("matrix.description")}</p>
        <div className={cn("overflow-x-auto", surfaceClassName)}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("matrix.feature")}</TableHead>
                {ACCESS_LEVELS.map((option) => (
                  <TableHead key={option}>{t(`levels.${option}.name`)}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {ACCESS_MATRIX.map((row) => (
                <TableRow key={row.feature}>
                  <TableCell className="font-medium">{t(`matrix.features.${row.feature}`)}</TableCell>
                  {ACCESS_LEVELS.map((option) => (
                    <TableCell
                      key={option}
                      className={cn(row[option] === "none" && "text-muted-foreground")}
                    >
                      {t(`matrix.values.${row[option]}`)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      {notice ? <InlineAlert tone="success">{notice}</InlineAlert> : null}
      {overview.error ? <InlineAlert>{errorMessage(overview.error)}</InlineAlert> : null}

      {/* Users and their levels */}
      <section className="flex flex-col gap-3">
        <h2 className={sectionTitleClassName}>{t("users.title")}</h2>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-56 flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 start-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder={t("users.searchPlaceholder")}
              aria-label={t("users.searchPlaceholder")}
              className={cn(inputClassName, "ps-8")}
            />
          </div>

          <Select
            value={level}
            onValueChange={(value) => {
              setLevel((value as AccessLevel | typeof ALL) ?? ALL)
              setPage(1)
            }}
            items={[
              { value: ALL, label: t("users.allLevels") },
              ...ACCESS_LEVELS.map((option) => ({
                value: option,
                label: t(`levels.${option}.name`),
              })),
            ]}
          >
            <SelectTrigger
              className={cn(selectTriggerClassName, "w-48")}
              aria-label={t("users.filterLevel")}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} className={selectPopupClassName}>
              <SelectItem value={ALL}>{t("users.allLevels")}</SelectItem>
              {ACCESS_LEVELS.map((option) => (
                <SelectItem key={option} value={option}>
                  {t(`levels.${option}.name`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="icon"
            className={iconButtonClassName}
            onClick={refreshAll}
            aria-label={t("users.refresh")}
            disabled={list.isLoading}
          >
            <RefreshCw className={list.isLoading ? "animate-spin" : undefined} />
          </Button>
        </div>

        {list.error ? <InlineAlert>{errorMessage(list.error)}</InlineAlert> : null}

        <div className={cn("overflow-hidden", surfaceClassName)}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("users.columns.user")}</TableHead>
                <TableHead>{t("users.columns.level")}</TableHead>
                <TableHead>{t("users.columns.heads")}</TableHead>
                <TableHead className="text-end">{t("users.columns.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.isLoading && list.data.users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                    {t("loading")}
                  </TableCell>
                </TableRow>
              ) : list.data.users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                    {t("users.empty")}
                  </TableCell>
                </TableRow>
              ) : (
                list.data.users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{user.full_name}</span>
                        <span dir="ltr" className="text-start text-xs text-muted-foreground">
                          {user.email}
                        </span>
                        {user.department ? (
                          <span className="text-xs text-muted-foreground">
                            {user.department.name}
                          </span>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell>
                      <AccessLevelBadge level={user.access_level} />
                    </TableCell>
                    <TableCell className="max-w-64 text-sm whitespace-normal text-muted-foreground">
                      {user.head_department_ids.length > 0
                        ? user.head_department_ids
                            .map((id) => departmentNames.get(id) ?? "…")
                            .join(separator)
                        : "–"}
                    </TableCell>
                    <TableCell className="text-end">
                      <Button
                        variant="outline"
                        size="sm"
                        className={cn(outlineButtonClassName, "h-9 px-3")}
                        onClick={() => {
                          setNotice(null)
                          setChanging(user)
                        }}
                      >
                        {t("users.change")}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <PaginationBar meta={list.data.meta} disabled={list.isLoading} onPageChange={setPage} />
      </section>

      {/* Department heads */}
      <section className="flex flex-col gap-3">
        <h2 className={sectionTitleClassName}>{t("departments.title")}</h2>
        <p className="text-sm text-muted-foreground">{t("departments.description")}</p>
        <div className={cn("overflow-hidden", surfaceClassName)}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("departments.columns.department")}</TableHead>
                <TableHead>{t("departments.columns.heads")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(overview.data?.departments ?? []).map((department) => (
                <TableRow key={department.id}>
                  <TableCell className="font-medium">{department.name}</TableCell>
                  <TableCell className="whitespace-normal">
                    {department.heads.length > 0 ? (
                      department.heads.map((head) => head.full_name).join(separator)
                    ) : (
                      <span className="text-muted-foreground">{t("departments.noHead")}</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      <ChangeLevelDialog
        user={changing}
        departments={overview.data?.departments ?? []}
        isSelf={changing?.id === currentUserId}
        onClose={() => setChanging(null)}
        onSaved={(message) => {
          if (changing?.id === currentUserId) onSelfChanged()
          setChanging(null)
          setNotice(message)
          refreshAll()
        }}
      />
    </div>
  )
}
