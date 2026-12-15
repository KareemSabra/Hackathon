"use client"

import { useTranslations } from "next-intl"
import { Lock } from "lucide-react"

import { InlineAlert } from "@/components/inline-alert"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAccess } from "@/features/access"
import { useErrorMessage } from "@/hooks/use-error-message"
import { surfaceClassName } from "@/lib/radar-styles"
import { cn } from "@/lib/utils"

import { useSlaConfig } from "../hooks/use-sla-settings"

import { SlaHolidaysEditor } from "./sla-holidays-editor"
import { SlaHoursEditor } from "./sla-hours-editor"
import { SlaTargetsEditor } from "./sla-targets-editor"

/** Response time targets, working hours and holidays. Full access roles only. */
export function SlaSettingsView() {
  const tAccess = useTranslations("access")
  const { isSuperAdmin, isLoading } = useAccess()

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">{tAccess("loading")}</p>
  }

  if (!isSuperAdmin) {
    return (
      <div className={cn("flex flex-col items-center gap-3 p-10 text-center", surfaceClassName)}>
        <Lock className="size-8 text-muted-foreground" aria-hidden />
        <p className="font-semibold">{tAccess("forbidden.title")}</p>
        <p className="text-sm text-muted-foreground">{tAccess("forbidden.description")}</p>
      </div>
    )
  }

  return <SlaManager />
}

function SlaManager() {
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
    <Tabs defaultValue="targets" className={cn("gap-4 p-5", surfaceClassName)}>
      <TabsList className="h-auto flex-wrap">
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
