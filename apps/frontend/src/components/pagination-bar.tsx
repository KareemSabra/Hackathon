"use client"

import { useTranslations } from "next-intl"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { PaginationMeta } from "@/types/api"
import {
  smallOutlineButtonClassName,
} from "@/lib/radar-styles"

type PaginationBarProps = {
  meta: PaginationMeta | null
  disabled?: boolean
  onPageChange: (page: number) => void
}

/** "Page x of y · n results" with previous / next buttons; hidden when there is nothing to show. */
export function PaginationBar({ meta, disabled, onPageChange }: PaginationBarProps) {
  const t = useTranslations("pagination")

  if (!meta || meta.total === 0) return null

  return (
    <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
      <span>
        {t("pageInfo", {
          page: meta.page,
          lastPage: meta.last_page ?? 1,
          total: meta.total,
        })}
      </span>
      <div className="flex gap-1">
        <Button
          variant="outline"
          size="sm"
          className={smallOutlineButtonClassName}
          disabled={!meta.previous_page || disabled}
          onClick={() => onPageChange(Math.max(1, meta.page - 1))}
        >
          <ChevronLeft data-icon="inline-start" className="rtl:rotate-180" />
          {t("previous")}
        </Button>
        <Button
          variant="outline"
          size="sm"
          className={smallOutlineButtonClassName}
          disabled={!meta.next_page || disabled}
          onClick={() => onPageChange(meta.page + 1)}
        >
          {t("next")}
          <ChevronRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
      </div>
    </div>
  )
}
