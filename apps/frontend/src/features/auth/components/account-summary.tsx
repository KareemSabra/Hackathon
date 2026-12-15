"use client"

import Link from "next/link"
import { ArrowRightIcon, PlusIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { RadarSpeedLines } from "@/components/radar-speed-lines"
import { Button } from "@/components/ui/button"

import { useAuthSession } from "../hooks/use-auth-session"

/** Compact blue welcome banner at the top of the home page: who you are and the two main actions. */
export function AccountSummary() {
  const t = useTranslations("auth.dashboard")
  // The dashboard shell redirects to the login page when there is no session.
  const { session } = useAuthSession()

  if (!session) return null

  const { user } = session
  const role = user.is_tech_head
    ? t("roleTechHead")
    : user.is_tech
      ? t("roleTech")
      : user.is_hod
        ? t("roleHod")
        : t("roleMember")

  return (
    <section className="relative flex flex-wrap items-center gap-x-6 gap-y-5 overflow-hidden rounded-[22px] bg-(--radar-blue) px-6 py-6 text-white shadow-(--radar-shadow) sm:px-8">
      <div
        aria-hidden
        className="pointer-events-none absolute -end-20 -top-32 size-72 rounded-full border border-white/10 bg-white/[.03]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -end-4 -top-20 size-48 rounded-full border border-white/10"
      />

      <span
        aria-hidden
        className="relative flex size-16 shrink-0 items-center justify-center rounded-full bg-white font-(family-name:--font-display) text-xl font-black text-(--radar-blue) uppercase ltr:italic"
      >
        {initials(user.full_name)}
      </span>

      <div className="relative flex min-w-0 flex-1 basis-60 flex-col gap-1.5">
        <RadarSpeedLines className="h-2.5" />
        <h1 className="truncate text-[clamp(24px,3vw,32px)] leading-[1.1] font-extrabold ltr:italic">
          {t("welcome", { name: firstName(user.full_name) })}
        </h1>
        <p className="flex flex-wrap items-center gap-x-2 text-[15px] text-white/80">
          {user.department?.name ? (
            <>
              <span>{user.department.name}</span>
              <span aria-hidden className="size-1 rounded-full bg-white/50" />
            </>
          ) : null}
          <span>{role}</span>
        </p>
      </div>

      <div className="relative flex flex-wrap gap-2.5">
        <Button
          size="lg"
          nativeButton={false}
          render={<Link href="/requests" />}
          className="h-11 gap-2 rounded-xl bg-(--radar-red) px-5 text-sm font-bold text-white hover:bg-(--radar-red-hover)"
        >
          {t("openRequests")}
          <ArrowRightIcon aria-hidden className="size-4 rtl:-scale-x-100" />
        </Button>
        <Button
          variant="ghost"
          size="lg"
          nativeButton={false}
          render={<Link href="/requests/new" />}
          className="h-11 gap-2 rounded-xl border border-white/30 px-5 text-sm font-bold text-white hover:bg-white/10 hover:text-white dark:hover:bg-white/10"
        >
          <PlusIcon aria-hidden className="size-4" />
          {t("newRequest")}
        </Button>
      </div>
    </section>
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
