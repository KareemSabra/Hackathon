"use client"

import type { ReactNode } from "react"
import { useTranslations } from "next-intl"

import { InlineAlert } from "@/components/inline-alert"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AccessRestricted, useAccess } from "@/features/access"
import { useErrorMessage } from "@/hooks/use-error-message"
import { surfaceClassName } from "@/lib/radar-styles"
import { cn } from "@/lib/utils"

import { useSlaConfig } from "../hooks/use-sla-settings"

import { SlaHolidaysEditor } from "./sla-holidays-editor"
import { SlaHoursEditor } from "./sla-hours-editor"
import { SlaTargetsEditor } from "./sla-targets-editor"

/**
 * The SLA page. Super admins see the overview and manage targets, working hours and holidays;
 * department heads only get the (read-only) overview of their departments; users get nothing.
 * `overview` is rendered as the first tab and only mounted for users who may see it.
 */
export function SlaSettingsView({ overview }: { overview: ReactNode }) {
  const tAccess = useTranslations("access")
  const t = useTranslations("sla.page")
  const { isSuperAdmin, level, isLoading } = useAccess()

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">{tAccess("loading")}</p>
  }

  if (isSuperAdmin) {
    return <SlaManager overview={overview} />
  }

  if (level === "department_head") {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">{t("departmentHeadScope")}</p>
        {overview}
      </div>
    )
  }

  return <AccessRestricted />
}

function SlaManager({ overview }: { overview: ReactNode }) {
  const t = useTranslations("sla.settings")
  const errorMessage = useErrorMessage()
  const { settings, holidays, targets } = useSlaConfig()

  const error = settings.error ?? holidays.error ?? targets.error
  const ready = settings.data && holidays.data && targets.data

  const reloadAll = () => {
    settings.reload()
    holidays.reload()
    targets.reload()
  }

  if (error) {
    return (
      <InlineAlert>
        <span>{errorMessage(error)}</span>{" "}
        <button type="button" className="font-medium underline" onClick={reloadAll}>
          {t("retry")}
        </button>
      </InlineAlert>
    )
  }

  if (!ready) {
    return (
      <div className="flex flex-col gap-3" role="status" aria-label={t("loading")}>
        <Skeleton className="h-10 w-72 rounded-xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    )
  }

  const [startHours, startMinutes] = settings.data!.work_start.split(":").map(Number)
  const [endHours, endMinutes] = settings.data!.work_end.split(":").map(Number)
  const dayMinutes = endHours * 60 + endMinutes - (startHours * 60 + startMinutes)

  return (
    <Tabs defaultValue="overview" className={cn("gap-4 p-5", surfaceClassName)}>
      <TabsList className="h-auto flex-wrap">
        <TabsTrigger value="overview" className="px-3 py-2">
          {t("tabs.overview")}
        </TabsTrigger>
        <TabsTrigger value="targets" className="px-3 py-2">
          {t("tabs.targets")}
        </TabsTrigger>
        <TabsTrigger value="hours" className="px-3 py-2">
          {t("tabs.hours")}
        </TabsTrigger>
        <TabsTrigger value="holidays" className="px-3 py-2">
          {t("tabs.holidays")}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overview">{overview}</TabsContent>
      <TabsContent value="targets">
        <SlaTargetsEditor
          targets={targets.data!}
          dayMinutes={dayMinutes}
          onSaved={targets.reload}
        />
      </TabsContent>
      <TabsContent value="hours">
        <SlaHoursEditor settings={settings.data!} onSaved={settings.reload} />
      </TabsContent>
      <TabsContent value="holidays">
        <SlaHolidaysEditor holidays={holidays.data!} onChanged={holidays.reload} />
      </TabsContent>
    </Tabs>
  )
}
