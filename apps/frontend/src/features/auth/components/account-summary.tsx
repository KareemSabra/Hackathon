"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"

import { useAuthSession } from "../hooks/use-auth-session"

import { AuthCard } from "./auth-card"

/** Landing screen after login; redirects to the login page when there is no session. */
export function AccountSummary() {
  const t = useTranslations("auth.dashboard")
  const router = useRouter()
  const { session, isLoading, logout } = useAuthSession()

  useEffect(() => {
    if (!isLoading && !session) router.replace("/login")
  }, [isLoading, session, router])

  if (!session) return null

  const { user } = session

  return (
    <AuthCard
      title={t("welcome", { name: user.full_name })}
      description={t("subtitle")}
    >
      <dl className="flex flex-col gap-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{t("email")}</dt>
          <dd dir="ltr" className="font-medium">
            {user.email}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{t("department")}</dt>
          <dd className="font-medium">{user.department?.name ?? "-"}</dd>
        </div>
      </dl>
      <Button size="lg" className="mt-6 w-full" nativeButton={false} render={<Link href="/requests" />}>
        {t("openRequests")}
      </Button>
      <Button variant="outline" size="lg" className="mt-2 w-full" onClick={logout}>
        {t("logout")}
      </Button>
    </AuthCard>
  )
}
