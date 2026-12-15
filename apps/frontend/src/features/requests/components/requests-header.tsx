"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { LogOutIcon, PlusIcon } from "lucide-react"

import { RadarSpeedLines } from "@/components/radar-speed-lines"
import { Button } from "@/components/ui/button"

import { useSessionToken } from "../hooks/use-session-token"

import { primaryButtonClassName } from "./radar-styles"

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join("")
}

/** Blue brand bar of every requests page; leaves room for the fixed language / theme toolbar. */
export function RequestsHeader() {
  const t = useTranslations("requests.header")
  const { logout, user } = useSessionToken()

  return (
    <header className="relative overflow-hidden bg-(--radar-blue) text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -end-24 -top-40 size-80 rounded-full border border-white/10 bg-white/[.03]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -end-8 -top-24 size-52 rounded-full border border-white/10"
      />

      <div className="relative mx-auto flex w-full max-w-[1800px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 pe-44 sm:px-6 sm:pe-44 lg:px-8 lg:pe-44">
        <Link
          href="/requests"
          className="flex items-center gap-3 rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-white/30"
        >
          <span
            dir="ltr"
            className="flex items-center gap-2.5 font-(family-name:--font-display) text-xl leading-none font-black tracking-[-.01em] uppercase italic"
          >
            <RadarSpeedLines className="h-[0.62em]" />
            Denamo Radar
          </span>
          <span
            aria-hidden
            className="hidden h-5 w-px bg-white/25 sm:block"
          />
          <span className="hidden text-sm font-semibold text-white/80 sm:inline">
            {t("title")}
          </span>
        </Link>

        <div className="ms-auto flex items-center gap-2">
          {user ? (
            <span className="hidden items-center gap-2.5 rounded-full border border-white/20 bg-white/10 py-1 ps-1 pe-3.5 text-[13px] font-semibold md:inline-flex">
              <span
                aria-hidden
                className="flex size-7 items-center justify-center rounded-full bg-white/20 text-xs font-bold"
              >
                {initials(user.full_name)}
              </span>
              {user.full_name}
            </span>
          ) : null}
          <Button
            nativeButton={false}
            render={<Link href="/requests/new" />}
            className={`${primaryButtonClassName} h-9 px-3.5 text-[13px]`}
          >
            <PlusIcon data-icon="inline-start" />
            {t("newRequest")}
          </Button>
          <Button
            variant="ghost"
            onClick={logout}
            aria-label={t("logout")}
            className="h-9 gap-2 rounded-xl border border-white/25 bg-white/10 px-3 text-[13px] font-semibold text-white hover:bg-white/20 hover:text-white dark:hover:bg-white/20"
          >
            <LogOutIcon data-icon="inline-start" className="rtl:rotate-180" />
            <span className="hidden sm:inline">{t("logout")}</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
