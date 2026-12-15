"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTranslations } from "next-intl"
import { PlusIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** Floating "New request" button shown on every authenticated page except the request forms. */
export function NewRequestFab() {
  const t = useTranslations("dashboard")
  const pathname = usePathname()

  if (pathname === "/requests/new" || /^\/requests\/[^/]+\/edit$/.test(pathname)) {
    return null
  }

  return (
    <Link
      href="/requests/new"
      aria-label={t("newRequest")}
      className={cn(
        "fixed end-5 bottom-5 z-40 flex h-12 items-center gap-2 rounded-full bg-(--radar-red) px-5 text-sm font-bold text-white shadow-[0_10px_30px_-8px_rgb(198_54_39/70%)] transition-colors outline-none hover:bg-(--radar-red-hover) focus-visible:ring-4 focus-visible:ring-(--radar-red)/30 sm:end-8 sm:bottom-8"
      )}
    >
      <PlusIcon className="size-5" />
      <span className="hidden sm:inline">{t("newRequest")}</span>
    </Link>
  )
}
