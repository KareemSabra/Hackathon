"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useErrorMessage } from "@/hooks/use-error-message"
import { cn } from "@/lib/utils"

import { useRequest } from "../hooks/use-request"
import { useSessionToken } from "../hooks/use-session-token"

import { errorAlertClassName, outlineButtonClassName } from "./radar-styles"
import { RequestForm } from "./request-form"

export function EditRequestView({ id }: { id: string }) {
  const t = useTranslations("requests.form")
  const tDetails = useTranslations("requests.details")
  const errorMessage = useErrorMessage()
  const { token } = useSessionToken()
  const { request, isLoading, error, reload } = useRequest(token, id)

  if (error) {
    const notFound = (error as { status?: number }).status === 404

    return (
      <div className="flex w-full flex-col items-start gap-3">
        <p role="alert" className={errorAlertClassName}>
          {notFound
            ? tDetails("notFound")
            : `${t("loadError")} ${errorMessage(error)}`}
        </p>
        {notFound ? null : (
          <Button
            variant="outline"
            onClick={reload}
            className={cn(outlineButtonClassName, "h-9 px-4 text-[13px]")}
          >
            {tDetails("retry")}
          </Button>
        )}
      </div>
    )
  }

  if (isLoading || !request) {
    return (
      <div className="flex w-full flex-col gap-6">
        <Skeleton className="h-32 w-full rounded-[22px] bg-(--radar-blue)/25" />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <Skeleton className="h-96 w-full rounded-2xl bg-(--radar-card)/70" />
          <Skeleton className="h-48 w-full rounded-2xl bg-(--radar-card)/70" />
        </div>
      </div>
    )
  }

  if (!request.can_edit) {
    return (
      <div className="flex w-full flex-col items-start gap-3">
        <p className="text-sm text-muted-foreground">{t("notEditable")}</p>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={`/requests/${id}`} />}
          className={cn(outlineButtonClassName, "h-9 px-4 text-[13px]")}
        >
          {tDetails("back")}
        </Button>
      </div>
    )
  }

  // Keyed by id so the form always starts from the loaded request
  return <RequestForm key={request.id} request={request} />
}
