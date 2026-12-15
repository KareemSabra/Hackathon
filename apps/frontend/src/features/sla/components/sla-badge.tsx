"use client"

import {
  CircleCheck,
  Clock,
  Hourglass,
  Pause,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

import type { SlaOption, SlaStatusId, SlaSummary } from "../types"

// Full class names so Tailwind can see them. The icon, not only the colour, tells the states apart.
const STATUS_STYLES: Record<SlaStatusId, string> = {
  on_track:
    "bg-emerald-500/15 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  at_risk:
    "bg-amber-500/20 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300",
  breached: "bg-red-500/15 text-red-800 dark:bg-red-500/20 dark:text-red-300",
  paused:
    "bg-slate-500/15 text-slate-800 dark:bg-slate-500/20 dark:text-slate-300",
  met: "bg-emerald-500/15 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  met_late:
    "bg-orange-500/15 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300",
}

const STATUS_ICONS: Record<SlaStatusId, LucideIcon> = {
  on_track: Clock,
  at_risk: Hourglass,
  breached: TriangleAlert,
  paused: Pause,
  met: CircleCheck,
  met_late: CircleCheck,
}

/** Colours of the progress bar of a response time, by its state. */
export const SLA_BAR_STYLES: Record<SlaStatusId, string> = {
  on_track: "bg-emerald-500",
  at_risk: "bg-amber-500",
  breached: "bg-red-500",
  paused: "bg-slate-400",
  met: "bg-emerald-500",
  met_late: "bg-orange-500",
}

export function SlaStatusBadge({
  status,
  className,
  title,
}: {
  status: SlaOption<SlaStatusId>
  className?: string
  title?: string
}) {
  const Icon = STATUS_ICONS[status.id]

  return (
    <Badge
      variant="ghost"
      title={title}
      className={cn(
        "h-6 px-2.5 py-0 text-xs font-semibold",
        STATUS_STYLES[status.id],
        className
      )}
    >
      <Icon data-icon="inline-start" aria-hidden />
      {status.title}
    </Badge>
  )
}

/**
 * The most urgent response time of a request, for cards and rows: its state and, as a tooltip, which stage it is
 * and when it is due. Renders nothing when no response time is running.
 */
export function SlaBadge({
  sla,
  className,
}: {
  sla: SlaSummary | null | undefined
  className?: string
}) {
  const t = useTranslations("sla.badge")
  const format = useFormatter()

  if (!sla) return null

  const tooltip =
    sla.status.id === "paused"
      ? t("tooltipPaused", { stage: sla.stage.title })
      : t("tooltip", {
          stage: sla.stage.title,
          due: format.dateTime(new Date(sla.due_at), {
            dateStyle: "medium",
            timeStyle: "short",
          }),
        })

  return (
    <SlaStatusBadge
      status={sla.status}
      title={tooltip}
      className={className}
    />
  )
}
