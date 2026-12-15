"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"

import { CheckboxList } from "@/components/checkbox-list"
import { InlineAlert } from "@/components/inline-alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useErrorMessage } from "@/hooks/use-error-message"
import {
  outlineButtonClassName,
  primaryButtonClassName,
} from "@/lib/radar-styles"
import { cn } from "@/lib/utils"

import { type LevelUser, useUpdateLevel } from "../hooks/use-permissions-data"
import { ACCESS_LEVELS, type AccessLevel, type DepartmentHeadsSummary } from "../types"

import { AccessLevelBadge } from "./access-level-badge"

type ChangeLevelDialogProps = {
  /** The user whose level is changed; the dialog is open while it is set. */
  user: LevelUser | null
  departments: DepartmentHeadsSummary[]
  isSelf: boolean
  onClose: () => void
  onSaved: (message: string) => void
}

export function ChangeLevelDialog({
  user,
  departments,
  isSelf,
  onClose,
  onSaved,
}: ChangeLevelDialogProps) {
  const t = useTranslations("access.change")

  return (
    <Dialog open={!!user} onOpenChange={(open) => (open ? null : onClose())}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>
            {t("description", { name: user?.full_name ?? "" })}
          </DialogDescription>
        </DialogHeader>
        {/* Keyed so the choices reset for each user. */}
        {user ? (
          <ChangeLevelForm
            key={user.id}
            user={user}
            departments={departments}
            isSelf={isSelf}
            onCancel={onClose}
            onSaved={onSaved}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

type ChangeLevelFormProps = Omit<ChangeLevelDialogProps, "user" | "onClose"> & {
  user: LevelUser
  onCancel: () => void
}

function ChangeLevelForm({ user, departments, isSelf, onCancel, onSaved }: ChangeLevelFormProps) {
  const t = useTranslations("access")
  const errorMessage = useErrorMessage()
  const { run, isPending, error } = useUpdateLevel()

  const [level, setLevel] = useState<AccessLevel>(user.access_level)
  const [headDepartmentIds, setHeadDepartmentIds] = useState<string[]>(user.head_department_ids)
  const [localError, setLocalError] = useState<string | null>(null)

  const departmentOptions = departments.map((department) => ({
    value: department.id,
    label: department.name,
  }))

  const save = async () => {
    if (level === "department_head" && headDepartmentIds.length === 0) {
      setLocalError(t("change.departmentsRequired"))
      return
    }

    setLocalError(null)

    const response = await run(user.id, {
      level,
      ...(level === "department_head" ? { head_department_ids: headDepartmentIds } : {}),
    })

    if (response) onSaved(response.message)
  }

  return (
    <div className="flex flex-col gap-4">
      {error ? <InlineAlert>{errorMessage(error)}</InlineAlert> : null}

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold">{t("change.levelLabel")}</legend>
        {ACCESS_LEVELS.map((option) => {
          // Super admins cannot lower their own level (the backend refuses it too).
          const disabled = isSelf && option !== "super_admin"

          return (
            <label
              key={option}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl border-[1.5px] border-(--radar-field-border) p-3 transition-colors hover:bg-muted",
                level === option && "border-(--radar-red) bg-(--radar-red)/5",
                disabled && "cursor-not-allowed opacity-50"
              )}
            >
              <input
                type="radio"
                name="access-level"
                value={option}
                className="mt-1 size-4 accent-(--radar-red)"
                checked={level === option}
                disabled={disabled}
                onChange={() => setLevel(option)}
              />
              <span className="flex flex-col gap-1">
                <AccessLevelBadge level={option} className="self-start" />
                <span className="text-sm text-muted-foreground">
                  {t(`levels.${option}.description`)}
                </span>
              </span>
            </label>
          )
        })}
        {isSelf ? (
          <p className="text-xs text-muted-foreground">{t("change.selfNote")}</p>
        ) : null}
      </fieldset>

      {level === "department_head" ? (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold">{t("change.departmentsLabel")}</span>
          <CheckboxList
            id="head-departments"
            options={departmentOptions}
            value={headDepartmentIds}
            onChange={(value) => {
              setHeadDepartmentIds(value)
              setLocalError(null)
            }}
            invalid={!!localError}
            emptyText={t("change.noDepartments")}
          />
          {localError ? (
            <p role="alert" className="text-sm text-destructive">
              {localError}
            </p>
          ) : null}
        </div>
      ) : null}

      <DialogFooter>
        <Button type="button" variant="outline" className={outlineButtonClassName} onClick={onCancel}>
          {t("change.cancel")}
        </Button>
        <Button type="button" className={primaryButtonClassName} disabled={isPending} onClick={save}>
          {isPending ? t("change.saving") : t("change.save")}
        </Button>
      </DialogFooter>
    </div>
  )
}
