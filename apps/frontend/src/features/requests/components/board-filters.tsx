"use client"

import { useEffect, useState } from "react"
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

import {
  BUSINESS_IMPACTS,
  REQUEST_MODULES,
  REQUEST_TYPES,
} from "../constants"
import type { RequestFilters, RequestScope } from "../types"

const ALL = "all"

type BoardFiltersProps = {
  filters: RequestFilters
  onChange: (filters: RequestFilters) => void
  showScope: boolean
}

export function BoardFilters({ filters, onChange, showScope }: BoardFiltersProps) {
  const t = useTranslations("requests.board")
  const tOptions = useTranslations("requests.options")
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

  const typeItems = [
    { value: ALL, label: t("allTypes") },
    ...REQUEST_TYPES.map((value) => ({ value, label: tOptions(`type.${value}`) })),
  ]
  const moduleItems = [
    { value: ALL, label: t("allModules") },
    ...REQUEST_MODULES.map((value) => ({
      value,
      label: tOptions(`module.${value}`),
    })),
  ]
  const impactItems = [
    { value: ALL, label: t("allImpacts") },
    ...BUSINESS_IMPACTS.map((value) => ({
      value,
      label: tOptions(`impact.${value}`),
    })),
  ]
  const scopeItems: { value: string; label: string }[] = [
    { value: ALL, label: t("scopeAll") },
    { value: "mine" satisfies RequestScope, label: t("scopeMine") },
    { value: "team" satisfies RequestScope, label: t("scopeTeam") },
  ]

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative w-full sm:w-72">
        <SearchIcon className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t("searchPlaceholder")}
          aria-label={t("searchPlaceholder")}
          className="ps-8"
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
          size="sm"
          onClick={() => {
            setSearch("")
            onChange({})
          }}
        >
          <XIcon data-icon="inline-start" />
          {t("clearFilters")}
        </Button>
      ) : null}
    </div>
  )
}

function FilterSelect({
  items,
  value,
  onChange,
}: {
  items: { value: string; label: string }[]
  value: string | undefined
  onChange: (value: string | null) => void
}) {
  return (
    <Select
      value={value ?? ALL}
      onValueChange={onChange}
      items={items}
    >
      <SelectTrigger className="w-full sm:w-auto sm:min-w-36">
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
