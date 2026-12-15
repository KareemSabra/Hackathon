"use client"

import Link from "next/link"
import { ArrowRightIcon, PlusIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { PageBanner } from "@/components/page-banner"
import { Button } from "@/components/ui/button"

import { useAuthSession } from "../hooks/use-auth-session"

/** Blue welcome banner at the top of the home page: who you are and the two main actions. */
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
    <PageBanner
      title={t("welcome", { name: firstName(user.full_name) })}
      leading={
        <span
          aria-hidden
          className="flex size-16 items-center justify-center rounded-full bg-white font-(family-name:--font-display) text-xl font-black text-(--radar-blue) uppercase ltr:italic"
        >
          {initials(user.full_name)}
        </span>
      }
      description={
        <>
          {user.department?.name ? (
            <>
              <span>{user.department.name}</span>
              <span aria-hidden className="size-1 rounded-full bg-white/50" />
            </>
          ) : null}
          <span>{role}</span>
        </>
      }
      actions={
        <>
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
        </>
      }
    />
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
