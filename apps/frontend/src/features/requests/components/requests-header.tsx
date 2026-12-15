"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { PlusIcon } from "lucide-react"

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
  const { user } = useSessionToken()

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
          className="rounded-lg text-base font-extrabold outline-none focus-visible:ring-4 focus-visible:ring-white/30"
        >
          {t("title")}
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
        </div>
      </div>
    </header>
  )
}
