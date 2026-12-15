"use client"

import { useState } from "react"
import { useFormatter, useTranslations } from "next-intl"
import { Save } from "lucide-react"

import { InlineAlert } from "@/components/inline-alert"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useErrorMessage } from "@/hooks/use-error-message"
import { inputClassName, primaryButtonClassName } from "@/lib/radar-styles"
import { cn } from "@/lib/utils"

import { useUpdateSlaSettings } from "../hooks/use-sla-settings"
import type { SlaSettings } from "../types"

/** ISO weekdays in the order the work week is usually read, starting on Sunday. */
const WEEK = [7, 1, 2, 3, 4, 5, 6]

type SlaHoursEditorProps = {
  settings: SlaSettings
  onSaved: () => void
}

/** Time zone, working days and hours, and when a response time counts as at risk. */
export function SlaHoursEditor({ settings, onSaved }: SlaHoursEditorProps) {
  const t = useTranslations("sla.settings.hours")
  const tCommon = useTranslations("sla.settings")
  const format = useFormatter()
  const errorMessage = useErrorMessage()
  const save = useUpdateSlaSettings()

  const [timeZone, setTimeZone] = useState(settings.time_zone)
  const [days, setDays] = useState<number[]>(settings.work_days)
  const [start, setStart] = useState(settings.work_start)
  const [end, setEnd] = useState(settings.work_end)
  const [atRisk, setAtRisk] = useState(String(settings.at_risk_percent))
  const [saved, setSaved] = useState(false)

  const percent = Number(atRisk)
  const valid =
    timeZone.trim().length > 0 &&
    days.length > 0 &&
    start.length > 0 &&
    end > start &&
    Number.isInteger(percent) &&
    percent >= 1 &&
    percent <= 99

  const weekday = (iso: number) =>
    // 2026-01-05 is a Monday, so ISO weekday n is the 4 + n of January
    format.dateTime(new Date(Date.UTC(2026, 0, 4 + iso)), {
      weekday: "long",
      timeZone: "UTC",
    })

  const submit = async () => {
    setSaved(false)

    const result = await save.run({
      time_zone: timeZone.trim(),
      work_days: days,
      work_start: start,
      work_end: end,
      at_risk_percent: percent,
    })

    if (result !== null) {
      setSaved(true)
      onSaved()
    }
  }

  const touch = () => setSaved(false)

  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h3 className="text-base font-extrabold text-(--radar-heading)">{t("title")}</h3>
        <p className="text-sm text-muted-foreground">{t("description")}</p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="sla-time-zone">{t("timeZone")}</Label>
        <Input
          id="sla-time-zone"
          dir="ltr"
          value={timeZone}
          onChange={(event) => {
            touch()
            setTimeZone(event.target.value)
          }}
          className={cn(inputClassName, "max-w-sm")}
        />
        <p className="text-xs text-muted-foreground">{t("timeZoneHint")}</p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium">{t("workDays")}</legend>
        <div className="flex flex-wrap gap-2">
          {WEEK.map((iso) => {
            const checked = days.includes(iso)

            return (
              <Label
                key={iso}
                className={cn(
                  "cursor-pointer gap-2 rounded-xl border-[1.5px] px-3 py-2.5 text-sm font-semibold",
                  checked
                    ? "border-(--radar-blue) bg-(--radar-chip) text-(--radar-chip-foreground)"
                    : "border-(--radar-field-border) bg-(--radar-card)"
                )}
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={(value) => {
                    touch()
                    setDays((current) =>
                      value
                        ? [...current, iso]
                        : current.filter((day) => day !== iso)
                    )
                  }}
                />
                {weekday(iso)}
              </Label>
            )
          })}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="sla-start">{t("start")}</Label>
          <Input
            id="sla-start"
            type="time"
            dir="ltr"
            value={start}
            onChange={(event) => {
              touch()
              setStart(event.target.value)
            }}
            className={inputClassName}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="sla-end">{t("end")}</Label>
          <Input
            id="sla-end"
            type="time"
            dir="ltr"
            value={end}
            aria-invalid={end <= start}
            onChange={(event) => {
              touch()
              setEnd(event.target.value)
            }}
            className={inputClassName}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="sla-at-risk">{t("atRisk")}</Label>
          <div className="flex items-center gap-2">
            <Input
              id="sla-at-risk"
              type="number"
              min={1}
              max={99}
              dir="ltr"
              value={atRisk}
              onChange={(event) => {
                touch()
                setAtRisk(event.target.value)
              }}
              className={cn(inputClassName, "w-24")}
            />
            <span aria-hidden>%</span>
          </div>
        </div>
      </div>
      <p className="-mt-2 text-xs text-muted-foreground">{t("atRiskHint")}</p>

      {save.error ? <InlineAlert>{errorMessage(save.error)}</InlineAlert> : null}
      {saved ? <InlineAlert tone="success">{tCommon("saved")}</InlineAlert> : null}

      <div>
        <Button className={primaryButtonClassName} onClick={submit} disabled={!valid || save.isPending}>
          <Save data-icon="inline-start" />
          {save.isPending ? t("saving") : t("save")}
        </Button>
      </div>
    </div>
  )
}
