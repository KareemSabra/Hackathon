"use client"

import { useEffect, type ReactNode } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRightIcon,
  BuildingIcon,
  LogOutIcon,
  MailIcon,
  PlusIcon,
  ShieldCheckIcon,
} from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"

import { useAuthSession } from "../hooks/use-auth-session"

import {
  RadarAuthLayout,
  RadarCard,
  RadarCardTitle,
  radarSubmitClassName,
} from "./radar-auth-layout"

/** Landing screen after login; redirects to the login page when there is no session. */
export function AccountSummary() {
  const t = useTranslations("auth.dashboard")
  const router = useRouter()
  const { session, isLoading, logout } = useAuthSession()

  useEffect(() => {
    if (!isLoading && !session) router.replace("/login")
  }, [isLoading, session, router])

  if (!session) {
    return (
      <RadarAuthLayout>
        <RadarCard>
          <div role="status" aria-label={t("loading")} className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <div className="size-16 animate-pulse rounded-full bg-muted" />
              <div className="h-8 flex-1 animate-pulse rounded-lg bg-muted" />
            </div>
            <div className="h-32 animate-pulse rounded-2xl bg-muted" />
            <div className="h-[54px] animate-pulse rounded-xl bg-muted" />
          </div>
        </RadarCard>
      </RadarAuthLayout>
    )
  }

  const { user } = session

  return (
    <RadarAuthLayout>
      <RadarCard
        footer={
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 font-bold text-(--radar-heading) underline-offset-3 hover:underline"
          >
            <LogOutIcon aria-hidden className="size-4 rtl:rotate-180" />
            {t("logout")}
          </button>
        }
      >
        <div className="flex items-center gap-4">
          <span
            aria-hidden
            className="relative flex size-16 shrink-0 items-center justify-center rounded-full bg-(--radar-blue) font-(family-name:--font-display) text-xl font-black text-white uppercase ltr:italic"
          >
            {initials(user.full_name)}
            <span className="absolute -end-0.5 bottom-0.5 size-4 rounded-full border-[3px] border-(--radar-card) bg-(--radar-red)" />
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <RadarCardTitle>{t("welcome", { name: firstName(user.full_name) })}</RadarCardTitle>
            <p className="text-[15px] leading-[1.55] text-muted-foreground">
              {t("subtitle")}
            </p>
          </div>
        </div>

        <dl className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-(--radar-footer)">
          <SummaryRow icon={MailIcon} label={t("email")}>
            <bdi dir="ltr">{user.email}</bdi>
          </SummaryRow>
          <SummaryRow icon={BuildingIcon} label={t("department")}>
            {user.department?.name ?? "-"}
          </SummaryRow>
          <SummaryRow icon={ShieldCheckIcon} label={t("role")}>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-(--radar-chip) px-2.5 py-0.5 text-xs font-bold text-(--radar-chip-foreground)">
              {user.is_hod ? t("roleHod") : t("roleMember")}
            </span>
          </SummaryRow>
        </dl>

        <div className="flex flex-col gap-2.5">
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href="/requests" />}
            className={radarSubmitClassName}
          >
            {t("openRequests")}
            <ArrowRightIcon aria-hidden className="size-[18px] rtl:-scale-x-100" />
          </Button>
          <Button
            variant="outline"
            size="lg"
            nativeButton={false}
            render={<Link href="/requests/new" />}
            className="h-[50px] gap-2 rounded-xl border-[1.5px] border-(--radar-heading) bg-transparent text-[15px] font-bold text-(--radar-heading) hover:bg-(--radar-chip) hover:text-(--radar-heading) dark:border-(--radar-heading) dark:bg-transparent dark:hover:bg-(--radar-chip)"
          >
            <PlusIcon aria-hidden className="size-[18px]" />
            {t("newRequest")}
          </Button>
        </div>
      </RadarCard>
    </RadarAuthLayout>
  )
}

function SummaryRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof MailIcon
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5 text-sm">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-(--radar-card) text-(--radar-heading)">
        <Icon aria-hidden className="size-4" />
      </span>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="ms-auto min-w-0 truncate text-end font-semibold text-foreground">
        {children}
      </dd>
    </div>
  )
}

function firstName(fullName: string) {
  return fullName.trim().split(/\s+/)[0] ?? fullName
}

function initials(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)

  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
}
