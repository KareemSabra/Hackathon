"use client"

import { useEffect, useState, type ReactNode } from "react"
import { useTranslations } from "next-intl"
import { SearchIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SLA_FILTERS } from "@/features/sla"
import { cn } from "@/lib/utils"

import {
  BUSINESS_IMPACTS,
  REQUEST_MODULES,
  REQUEST_TYPES,
} from "../constants"
import type { RequestFilters, RequestScope } from "../types"

import {
  ghostButtonClassName,
  inputClassName,
  selectPopupClassName,
  selectTriggerClassName,
} from "./radar-styles"

const ALL = "all"

type BoardFiltersProps = {
  filters: RequestFilters
  onChange: (filters: RequestFilters) => void
  showScope: boolean
  /** Rendered at the end of the bar (e.g. the view switcher). */
  actions?: ReactNode
}

export function BoardFilters({
  filters,
  onChange,
  showScope,
  actions,
}: BoardFiltersProps) {
  const t = useTranslations("requests.board")
  const tOptions = useTranslations("requests.options")
  const tFilters = useTranslations("requests.filters")
  const tSla = useTranslations("sla.filter")
  const [search, setSearch] = useState(filters.search ?? "")

  // Search waits for a pause in typing; other filters apply immediately.
  useEffect(() => {
    const handle = setTimeout(() => {
      const next = search.trim() || undefined

      if (next !== filters.search) onChange({ ...filters, search: next })
    }, 350)

    return () => clearTimeout(handle)
  }, [search, filters, onChange])

  const hasFilters = Object.values(filters).some(Boolean) || search !== ""

  function set<K extends keyof RequestFilters>(
    key: K,
    value: string | null
  ) {
    onChange({
      ...filters,
      [key]: value && value !== ALL ? value : undefined,
    })
  }

  // Short labels keep the bar compact; the dropdown adds a line explaining each option.
  const typeItems: FilterItem[] = [
    { value: ALL, label: t("allTypes") },
    ...REQUEST_TYPES.map((value) => ({
      value,
      label: tFilters(`type.${value}`),
      hint: tFilters(`typeHint.${value}`),
    })),
  ]
  const moduleItems: FilterItem[] = [
    { value: ALL, label: t("allModules") },
    ...REQUEST_MODULES.map((value) => ({
      value,
      label: tOptions(`module.${value}`),
    })),
  ]
  const impactItems: FilterItem[] = [
    { value: ALL, label: t("allImpacts") },
    ...BUSINESS_IMPACTS.map((value) => ({
      value,
      label: tFilters(`impact.${value}`),
      hint: tFilters(`impactHint.${value}`),
    })),
  ]
  const slaItems: FilterItem[] = [
    { value: ALL, label: tSla("all") },
    ...SLA_FILTERS.map((value) => ({
      value,
      label: tSla(value),
    })),
  ]
  const scopeItems: FilterItem[] = [
    { value: ALL, label: t("scopeAll"), hint: tFilters("scopeHint.all") },
    {
      value: "mine" satisfies RequestScope,
      label: t("scopeMine"),
      hint: tFilters("scopeHint.mine"),
    },
    {
      value: "team" satisfies RequestScope,
      label: t("scopeTeam"),
      hint: tFilters("scopeHint.team"),
    },
  ]

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-56 flex-1 sm:max-w-xs">
        <SearchIcon className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t("searchPlaceholder")}
          aria-label={t("searchPlaceholder")}
          className={cn(inputClassName, "ps-8")}
        />
      </div>

      <FilterSelect
        items={typeItems}
        value={filters.type}
        onChange={(value) => set("type", value)}
      />
      <FilterSelect
        items={moduleItems}
        value={filters.module}
        onChange={(value) => set("module", value)}
      />
      <FilterSelect
        items={impactItems}
        value={filters.business_impact}
        onChange={(value) => set("business_impact", value)}
      />
      <FilterSelect
        items={slaItems}
        value={filters.sla}
        onChange={(value) => set("sla", value)}
      />
      {showScope ? (
        <FilterSelect
          items={scopeItems}
          value={filters.scope}
          onChange={(value) => set("scope", value)}
        />
      ) : null}

      {hasFilters ? (
        <Button
          variant="ghost"
          className={cn(ghostButtonClassName, "text-(--radar-heading)")}
          onClick={() => {
            setSearch("")
            onChange({})
          }}
        >
          <XIcon data-icon="inline-start" />
          {t("clearFilters")}
        </Button>
      ) : null}

      {actions ? <div className="ms-auto">{actions}</div> : null}
    </div>
  )
}

type FilterItem = { value: string; label: string; hint?: string }

function FilterSelect({
  items,
  value,
  onChange,
}: {
  items: FilterItem[]
  value: string | undefined
  onChange: (value: string | null) => void
}) {
  const active = value !== undefined && value !== ALL
  const selected = items.find((item) => item.value === (value ?? ALL))

  return (
    <Select
      value={value ?? ALL}
      onValueChange={onChange}
      items={items}
    >
      <SelectTrigger
        title={selected?.hint ? `${selected.label}: ${selected.hint}` : selected?.label}
        className={cn(
          selectTriggerClassName,
          "w-full font-semibold sm:w-auto sm:min-w-36",
          active &&
            "border-(--radar-blue) bg-(--radar-chip) text-(--radar-chip-foreground) dark:bg-(--radar-chip)"
        )}
      >
        <SelectValue />
      </SelectTrigger>
      {/* Wider than the trigger so every option reads in full */}
      <SelectContent
        alignItemWithTrigger={false}
        align="start"
        className={cn(
          selectPopupClassName,
          "w-max max-w-[min(22rem,calc(100vw-2rem))] min-w-(--anchor-width)"
        )}
      >
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value} label={item.label}>
            <span className="flex min-w-0 flex-col gap-0.5 whitespace-normal">
              <span>{item.label}</span>
              {item.hint ? (
                <span className="text-xs font-normal text-muted-foreground">
                  {item.hint}
                </span>
              ) : null}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
