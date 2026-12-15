"use client"

import { useTranslations } from "next-intl"

import { InlineAlert } from "@/components/inline-alert"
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
import {
  outlineButtonClassName,
} from "@/lib/radar-styles"

import { useDeleteUser } from "../hooks/use-user-actions"
import type { User } from "../types"

type DeleteUserDialogProps = {
  /** The user to delete; the dialog is open while it is set. */
  user: User | null
  onClose: () => void
  onDeleted: (message: string) => void
}

export function DeleteUserDialog({ user, onClose, onDeleted }: DeleteUserDialogProps) {
  const t = useTranslations("users.delete")
  const errorMessage = useErrorMessage()
  const { run, isPending, error, reset } = useDeleteUser()

  const close = () => {
    reset()
    onClose()
  }

  const confirm = async () => {
    if (!user) return

    const response = await run(user.id)
    if (response) {
      reset()
      onDeleted(response.message)
    }
  }

  return (
    <AlertDialog
      open={!!user}
      onOpenChange={(open) => {
        if (!open && !isPending) close()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("title")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("description", { name: user?.full_name ?? "" })}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error ? <InlineAlert>{errorMessage(error)}</InlineAlert> : null}

        <AlertDialogFooter>
          <AlertDialogCancel className={outlineButtonClassName} disabled={isPending}>{t("cancel")}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={isPending} onClick={confirm}>
            {isPending ? t("deleting") : t("confirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
