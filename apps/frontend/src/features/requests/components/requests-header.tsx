"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { LogOutIcon, PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

import { useSessionToken } from "../hooks/use-session-token"

/** Top bar of every requests page; leaves room for the fixed language / theme toolbar. */
export function RequestsHeader() {
  const t = useTranslations("requests.header")
  const { logout, user } = useSessionToken()

  return (
    <header className="flex flex-wrap items-center gap-3 pe-28 sm:pe-32">
      <Link href="/requests" className="text-lg font-semibold">
        {t("title")}
      </Link>
      <div className="ms-auto flex items-center gap-2">
        {user ? (
          <span className="hidden text-sm text-muted-foreground md:inline">
            {user.full_name}
          </span>
        ) : null}
        <Button size="sm" nativeButton={false} render={<Link href="/requests/new" />}>
          <PlusIcon data-icon="inline-start" />
          {t("newRequest")}
        </Button>
        <Button size="sm" variant="outline" onClick={logout}>
          <LogOutIcon data-icon="inline-start" className="rtl:rotate-180" />
          <span className="hidden sm:inline">{t("logout")}</span>
        </Button>
      </div>
    </header>
  )
}
