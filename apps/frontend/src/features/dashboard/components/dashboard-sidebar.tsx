"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTranslations } from "next-intl"
import { Building2, Home, LogOut, Users, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import logoDark from "@/photos/logo-dark.png"
import logoLight from "@/photos/logo-light.png"

type NavItem = {
  href: string
  label: "home" | "users" | "departments"
  icon: LucideIcon
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "home", icon: Home },
  { href: "/dashboard/users", label: "users", icon: Users },
  { href: "/dashboard/departments", label: "departments", icon: Building2 },
]

type DashboardSidebarProps = {
  onLogout: () => void
}

export function DashboardSidebar({ onLogout }: DashboardSidebarProps) {
  const t = useTranslations("dashboard.sidebar")
  const pathname = usePathname()

  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`)

  return (
    <aside className="sticky top-0 flex h-svh w-60 shrink-0 flex-col border-e bg-background">
      <Link
        href="/dashboard"
        className="block border-b px-5 py-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {/* Both are rendered; CSS shows the one that matches the theme, so there is no flash. */}
        <Image
          src={logoLight}
          alt="Denamo"
          loading="eager"
          unoptimized
          className="h-auto w-full dark:hidden"
        />
        <Image
          src={logoDark}
          alt="Denamo"
          loading="eager"
          unoptimized
          className="hidden h-auto w-full dark:block"
        />
      </Link>

      <nav aria-label={t("navigation")} className="flex-1 overflow-y-auto p-3">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href)

            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  {t(label)}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="border-t p-3">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <LogOut className="size-4 shrink-0 rtl:rotate-180" />
          {t("logout")}
        </button>
      </div>
    </aside>
  )
}
