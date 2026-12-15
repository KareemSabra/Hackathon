"use client"

import { useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Save } from "lucide-react"

import { InlineAlert } from "@/components/inline-alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useErrorMessage } from "@/hooks/use-error-message"
import { inputClassName, primaryButtonClassName } from "@/lib/radar-styles"
import { cn } from "@/lib/utils"

import { useUpdateSlaTargets } from "../hooks/use-sla-settings"
import { formatBusinessDuration } from "../lib/format-duration"
import {
  SLA_IMPACTS,
  SLA_STAGES,
  type SlaTarget,
  type SlaTargetPayload,
} from "../types"

const keyOf = (stage: string, impact: string) => `${stage}:${impact}`

type SlaTargetsEditorProps = {
  targets: SlaTarget[]
  /** Length of a business day in minutes, to hint how long a target is in days. */
  dayMinutes: number
  onSaved: () => void
}

/** Stage x business impact grid of targets, in business hours. */
export function SlaTargetsEditor({
  targets,
  dayMinutes,
  onSaved,
}: SlaTargetsEditorProps) {
  const t = useTranslations("sla.settings")
  const locale = useLocale()
  const errorMessage = useErrorMessage()
  const save = useUpdateSlaTargets()

  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      targets.map((target) => [
        keyOf(target.stage.id, target.business_impact.id),
        String(target.target_hours),
      ])
    )
  )
  const [saved, setSaved] = useState(false)

  // Titles come from the backend in the active language
  const stageTitles = new Map(targets.map((item) => [item.stage.id, item.stage.title]))
  const impactTitles = new Map(
    targets.map((item) => [item.business_impact.id, item.business_impact.title])
  )

  const parsed = (stage: string, impact: string) =>
    Number(values[keyOf(stage, impact)])
  const isValid = (stage: string, impact: string) => {
    const hours = parsed(stage, impact)

    return Number.isFinite(hours) && hours >= 0.25
  }
  const allValid = SLA_STAGES.every((stage) =>
    SLA_IMPACTS.every((impact) => isValid(stage, impact))
  )

  const submit = async () => {
    setSaved(false)

    const payload: SlaTargetPayload[] = SLA_STAGES.flatMap((stage) =>
      SLA_IMPACTS.map((impact) => ({
        stage,
        business_impact: impact,
        target_hours: parsed(stage, impact),
      }))
    )

    if ((await save.run(payload)) !== null) {
      setSaved(true)
      onSaved()
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-base font-extrabold text-(--radar-heading)">
          {t("targets.title")}
        </h3>
        <p className="text-sm text-muted-foreground">
          {t("targets.description")}
        </p>
        <p className="text-xs text-muted-foreground">
          {t("targets.dayHint", {
            time: formatBusinessDuration(dayMinutes, null, locale),
          })}
        </p>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("targets.stage")}</TableHead>
              {SLA_IMPACTS.map((impact) => (
                <TableHead key={impact} className="min-w-36">
                  {(impactTitles.get(impact) ?? impact).split(" - ")[0]}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {SLA_STAGES.map((stage) => (
              <TableRow key={stage}>
                <TableCell className="font-semibold">
                  {stageTitles.get(stage) ?? stage}
                </TableCell>
                {SLA_IMPACTS.map((impact) => {
                  const invalid = !isValid(stage, impact)
                  const id = `sla-target-${stage}-${impact}`

                  return (
                    <TableCell key={impact}>
                      <div className="flex flex-col gap-1">
                        <Input
                          id={id}
                          type="number"
                          inputMode="decimal"
                          min={0.25}
                          step={0.25}
                          dir="ltr"
                          value={values[keyOf(stage, impact)] ?? ""}
                          aria-invalid={invalid}
                          aria-label={`${stageTitles.get(stage) ?? stage}, ${
                            impactTitles.get(impact) ?? impact
                          } (${t("targets.unit")})`}
                          onChange={(event) => {
                            setSaved(false)
                            setValues((current) => ({
                              ...current,
                              [keyOf(stage, impact)]: event.target.value,
                            }))
                          }}
                          className={cn(inputClassName, "h-10 w-28")}
                        />
                        <span className="text-xs text-muted-foreground">
                          {invalid
                            ? t("targets.unit")
                            : formatBusinessDuration(
                                parsed(stage, impact) * 60,
                                dayMinutes,
                                locale
                              )}
                        </span>
                      </div>
                    </TableCell>
                  )
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {save.error ? <InlineAlert>{errorMessage(save.error)}</InlineAlert> : null}
      {saved ? <InlineAlert tone="success">{t("saved")}</InlineAlert> : null}

      <div>
        <Button
          className={primaryButtonClassName}
          onClick={submit}
          disabled={!allValid || save.isPending}
        >
          <Save data-icon="inline-start" />
          {save.isPending ? t("targets.saving") : t("targets.save")}
        </Button>
      </div>
    </div>
  )
}
