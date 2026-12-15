"use client"

import { useTranslations } from "next-intl"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useErrorMessage } from "@/hooks/use-error-message"

import { useDeleteDepartment } from "../hooks/use-department-actions"
import type { Department } from "../types"

import { InlineAlert } from "@/components/inline-alert"
import {
  outlineButtonClassName,
} from "@/lib/radar-styles"

type DeleteDepartmentDialogProps = {
  /** The department to delete; the dialog is open while it is set. */
  department: Department | null
  onClose: () => void
  onDeleted: (message: string) => void
}

export function DeleteDepartmentDialog({
  department,
  onClose,
  onDeleted,
}: DeleteDepartmentDialogProps) {
  const t = useTranslations("departments.delete")
  const errorMessage = useErrorMessage()
  const { run, isPending, error, reset } = useDeleteDepartment()

  const close = () => {
    reset()
    onClose()
  }

  const confirm = async () => {
    if (!department) return

    const response = await run(department.id)
    if (response) {
      reset()
      onDeleted(response.message)
    }
  }

  return (
    <AlertDialog
      open={!!department}
      onOpenChange={(open) => {
        if (!open && !isPending) close()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("title")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("description", { name: department?.name ?? "" })}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error ? <InlineAlert>{errorMessage(error)}</InlineAlert> : null}

        <AlertDialogFooter>
          <AlertDialogCancel className={outlineButtonClassName} disabled={isPending}>{t("cancel")}</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            className="h-11 rounded-xl px-5 text-sm font-bold"
            disabled={isPending}
            onClick={confirm}
          >
            {isPending ? t("deleting") : t("confirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
