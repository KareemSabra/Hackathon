import { AlertTriangleIcon, BugIcon, LightbulbIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

import type {
  BusinessImpact,
  Option,
  RequestStatus,
  RequestType,
} from "../types"

// Full class names so Tailwind can see them.
const STATUS_STYLES: Record<RequestStatus, string> = {
  pending_hod_approval:
    "bg-amber-500/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
  hod_rejection:
    "bg-red-500/15 text-red-800 dark:bg-red-500/20 dark:text-red-300",
  pending_tech_review:
    "bg-violet-500/15 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300",
  under_assessment:
    "bg-indigo-500/15 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300",
  planned: "bg-sky-500/15 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300",
  in_progress:
    "bg-blue-500/15 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300",
  testing:
    "bg-cyan-500/15 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300",
  pending_uat:
    "bg-teal-500/15 text-teal-800 dark:bg-teal-500/20 dark:text-teal-300",
  ready_for_release:
    "bg-lime-500/15 text-lime-800 dark:bg-lime-500/20 dark:text-lime-300",
  released:
    "bg-emerald-500/15 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  closed:
    "bg-slate-500/15 text-slate-800 dark:bg-slate-500/20 dark:text-slate-300",
  declined_deferred:
    "bg-rose-500/15 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300",
  with_tech_team:
    "bg-blue-500/15 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300",
}

/** Solid dot of the same hue as the status badge; used on board column headers. */
export const STATUS_DOT_STYLES: Record<RequestStatus, string> = {
  pending_hod_approval: "bg-amber-500",
  hod_rejection: "bg-red-500",
  pending_tech_review: "bg-violet-500",
  under_assessment: "bg-indigo-500",
  planned: "bg-sky-500",
  in_progress: "bg-blue-500",
  testing: "bg-cyan-500",
  pending_uat: "bg-teal-500",
  ready_for_release: "bg-lime-500",
  released: "bg-emerald-500",
  closed: "bg-slate-500",
  declined_deferred: "bg-rose-500",
  with_tech_team: "bg-blue-500",
}

const IMPACT_STYLES: Record<BusinessImpact, string> = {
  critical: "bg-red-500/15 text-red-800 dark:bg-red-500/20 dark:text-red-300",
  high: "bg-orange-500/15 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300",
  medium:
    "bg-yellow-500/15 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300",
  low: "bg-slate-500/15 text-slate-800 dark:bg-slate-500/20 dark:text-slate-300",
}

const IMPACT_DOT_STYLES: Record<BusinessImpact, string> = {
  critical: "bg-red-500",
  high: "bg-orange-400",
  medium: "bg-yellow-400",
  low: "bg-slate-400",
}

const BADGE_BASE = "h-6 px-2.5 py-0 text-xs font-semibold"

/** Glass chip for badges sitting on the blue page banner: the hue lives in the dot only. */
const ON_BANNER =
  "h-7 gap-1.5 border border-white/20 bg-white/10 px-3 text-white backdrop-blur-sm dark:border-white/20 dark:bg-white/10 dark:text-white"

export function StatusBadge({
  status,
  onBanner,
  className,
}: {
  status: Option<RequestStatus>
  /** Use the glass look of the blue page banner. */
  onBanner?: boolean
  className?: string
}) {
  return (
    <Badge
      variant="ghost"
      className={cn(
        BADGE_BASE,
        onBanner ? ON_BANNER : STATUS_STYLES[status.id],
        className
      )}
    >
      <span
        aria-hidden
        className={cn(
          "rounded-full",
          onBanner ? "size-2" : "size-1.5",
          STATUS_DOT_STYLES[status.id]
        )}
      />
      {status.title}
    </Badge>
  )
}

export function TypeBadge({
  type,
  onBanner,
  className,
}: {
  type: Option<RequestType>
  onBanner?: boolean
  className?: string
}) {
  const Icon = type.id === "defect" ? BugIcon : LightbulbIcon

  return (
    <Badge
      variant="outline"
      className={cn(
        BADGE_BASE,
        onBanner
          ? ON_BANNER
          : "border-(--radar-field-border)/60 bg-(--radar-chip) text-(--radar-chip-foreground)",
        className
      )}
    >
      <Icon data-icon="inline-start" />
      {type.title}
    </Badge>
  )
}

export function ImpactBadge({
  impact,
  onBanner,
  className,
}: {
  impact: Option<BusinessImpact>
  onBanner?: boolean
  className?: string
}) {
  return (
    <Badge
      variant="ghost"
      className={cn(
        BADGE_BASE,
        onBanner ? ON_BANNER : IMPACT_STYLES[impact.id],
        className
      )}
    >
      {onBanner ? (
        <span
          aria-hidden
          className={cn("size-2 rounded-full", IMPACT_DOT_STYLES[impact.id])}
        />
      ) : null}
      {impact.title}
    </Badge>
  )
}

export function ExpeditedBadge({ label }: { label: string }) {
  return (
    <Badge
      className={cn(
        BADGE_BASE,
        "h-7 bg-(--radar-red) px-3 text-white shadow-sm dark:bg-(--radar-red)"
      )}
    >
      <AlertTriangleIcon data-icon="inline-start" />
      {label}
    </Badge>
  )
}
