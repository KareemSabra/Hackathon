"use client"

import { useState } from "react"
import { useFormatter, useTranslations } from "next-intl"
import { Plus, Trash2 } from "lucide-react"

import { InlineAlert } from "@/components/inline-alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useErrorMessage } from "@/hooks/use-error-message"
import {
  iconButtonClassName,
  inputClassName,
  primaryButtonClassName,
  surfaceClassName,
} from "@/lib/radar-styles"
import { cn } from "@/lib/utils"

import {
  useCreateSlaHoliday,
  useDeleteSlaHoliday,
} from "../hooks/use-sla-settings"
import type { SlaHoliday } from "../types"

type SlaHolidaysEditorProps = {
  holidays: SlaHoliday[]
  onChanged: () => void
}

/** Days off that do not count towards a response time. */
export function SlaHolidaysEditor({ holidays, onChanged }: SlaHolidaysEditorProps) {
  const t = useTranslations("sla.settings.holidays")
  const format = useFormatter()
  const errorMessage = useErrorMessage()
  const create = useCreateSlaHoliday()
  const remove = useDeleteSlaHoliday()

  const [day, setDay] = useState("")
  const [name, setName] = useState("")
  const [notice, setNotice] = useState<string | null>(null)

  const formatDay = (value: string) =>
    format.dateTime(new Date(`${value}T00:00:00Z`), {
      dateStyle: "full",
      timeZone: "UTC",
    })

  const add = async () => {
    setNotice(null)

    if ((await create.run({ day, name: name.trim() })) !== null) {
      setDay("")
      setName("")
      setNotice(t("added"))
      onChanged()
    }
  }

  const drop = async (holiday: SlaHoliday) => {
    setNotice(null)

    if ((await remove.run(holiday.id)) !== null) {
      setNotice(t("removed"))
      onChanged()
    }
  }

  const error = create.error ?? remove.error

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-base font-extrabold text-(--radar-heading)">{t("title")}</h3>
        <p className="text-sm text-muted-foreground">{t("description")}</p>
      </div>

      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          void add()
        }}
      >
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="sla-holiday-day">{t("date")}</Label>
          <Input
            id="sla-holiday-day"
            type="date"
            dir="ltr"
            required
            value={day}
            onChange={(event) => setDay(event.target.value)}
            className={inputClassName}
          />
        </div>
        <div className="flex min-w-56 flex-1 flex-col gap-1.5 sm:max-w-sm">
          <Label htmlFor="sla-holiday-name">{t("name")}</Label>
          <Input
            id="sla-holiday-name"
            required
            maxLength={200}
            value={name}
            placeholder={t("namePlaceholder")}
            onChange={(event) => setName(event.target.value)}
            className={inputClassName}
          />
        </div>
        <Button
          type="submit"
          className={primaryButtonClassName}
          disabled={!day || name.trim().length === 0 || create.isPending}
        >
          <Plus data-icon="inline-start" />
          {create.isPending ? t("adding") : t("add")}
        </Button>
      </form>

      {error ? <InlineAlert>{errorMessage(error)}</InlineAlert> : null}
      {notice ? <InlineAlert tone="success">{notice}</InlineAlert> : null}

      <div className={cn("overflow-hidden", surfaceClassName)}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("date")}</TableHead>
              <TableHead>{t("name")}</TableHead>
              <TableHead className="w-16" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {holidays.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="py-8 text-center text-muted-foreground">
                  {t("empty")}
                </TableCell>
              </TableRow>
            ) : (
              holidays.map((holiday) => (
                <TableRow key={holiday.id}>
                  <TableCell className="font-medium">{formatDay(holiday.day)}</TableCell>
                  <TableCell>{holiday.name}</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      className={cn(iconButtonClassName, "size-9")}
                      aria-label={t("remove", { name: holiday.name })}
                      disabled={remove.isPending}
                      onClick={() => void drop(holiday)}
                    >
                      <Trash2 />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
