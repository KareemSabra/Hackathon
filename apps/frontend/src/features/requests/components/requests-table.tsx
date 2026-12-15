"use client"

import { useFormatter, useTranslations } from "next-intl"
import { InboxIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { SlaBadge } from "@/features/sla"
import { cn } from "@/lib/utils"

import type { BoardColumnView } from "../hooks/use-requests-board"
import type { RequestBrief, RequestStatus } from "../types"

import { outlineButtonClassName, surfaceClassName } from "./radar-styles"
import {
  ExpeditedBadge,
  ImpactBadge,
  StatusBadge,
  TypeBadge,
} from "./request-badges"

type RequestsTableProps = {
  columns: BoardColumnView[]
  activeId: string | null
  onOpen: (request: RequestBrief) => void
  onLoadMore: (status: RequestStatus) => void
}

export function RequestsTable({
  columns,
  activeId,
  onOpen,
  onLoadMore,
}: RequestsTableProps) {
  const t = useTranslations("requests.board")
  const format = useFormatter()

  const rows = columns.flatMap((column) => column.items)
  const withMore = columns.filter((column) => column.has_more)

  return (
    <div className="flex flex-col gap-3">
      <div className={cn("overflow-hidden", surfaceClassName)}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("columns.code")}</TableHead>
              <TableHead>{t("columns.title")}</TableHead>
              <TableHead>{t("columns.status")}</TableHead>
              <TableHead>{t("columns.type")}</TableHead>
              <TableHead>{t("columns.impact")}</TableHead>
              <TableHead>{t("columns.sla")}</TableHead>
              <TableHead>{t("columns.requester")}</TableHead>
              <TableHead>{t("columns.department")}</TableHead>
              <TableHead>{t("columns.submitted")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={9}
                  className="py-10 text-center text-muted-foreground"
                >
                  <InboxIcon aria-hidden className="mx-auto mb-2 size-5 opacity-60" />
                  {t("emptyTable")}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((request) => {
                const date = request.submitted_at ?? request.created_at

                return (
                  <TableRow
                    key={request.id}
                    tabIndex={0}
                    role="button"
                    onClick={() => onOpen(request)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault()
                        onOpen(request)
                      }
                    }}
                    data-state={request.id === activeId ? "selected" : undefined}
                    className="cursor-pointer outline-none focus-visible:bg-muted/60 focus-visible:ring-2 focus-visible:ring-(--radar-red)/30 focus-visible:ring-inset"
                  >
                    <TableCell>
                      <span
                        dir="ltr"
                        className="rounded-md bg-(--radar-chip) px-2 py-1 text-[11px] leading-none font-bold tracking-[.04em] text-(--radar-chip-foreground)"
                      >
                        {request.code ?? "-"}
                      </span>
                    </TableCell>
                    <TableCell className="max-w-72 min-w-52 font-semibold whitespace-normal">
                      <span className="line-clamp-2">
                        {request.title ?? t("untitledDraft")}
                      </span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={request.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <TypeBadge type={request.type} />
                        {request.is_expedited ? (
                          <ExpeditedBadge label={t("expedited")} />
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell>
                      {request.business_impact ? (
                        <ImpactBadge impact={request.business_impact} />
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {request.sla ? (
                        <SlaBadge sla={request.sla} />
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {request.requester?.full_name ?? (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {request.department?.name ?? "-"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <time dateTime={date}>
                        {format.dateTime(new Date(date), { dateStyle: "medium" })}
                      </time>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      {withMore.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {withMore.map((column) => (
            <Button
              key={column.status.id}
              variant="outline"
              disabled={column.isLoadingMore}
              onClick={() => onLoadMore(column.status.id)}
              className={cn(outlineButtonClassName, "h-9 px-4 text-[13px]")}
            >
              {column.isLoadingMore
                ? t("loadingMore")
                : t("loadMoreStatus", { status: column.status.title })}
            </Button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
