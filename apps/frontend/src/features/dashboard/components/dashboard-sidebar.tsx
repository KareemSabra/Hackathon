"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTranslations } from "next-intl"
import {
  Building2,
  ClipboardList,
  Home,
  LogOut,
  ScrollText,
  ShieldCheck,
  Timer,
  Users,
  type LucideIcon,
} from "lucide-react"

import { RadarSpeedLines } from "@/components/radar-speed-lines"
import { type AccessLevel, useAccess } from "@/features/access"
import { cn } from "@/lib/utils"

type NavItem = {
  href: string
  label:
    | "home"
    | "requests"
    | "users"
    | "departments"
    | "permissions"
    | "sla"
    | "logs"
  icon: LucideIcon
  /** Levels that see the item; every level when omitted. */
  levels?: AccessLevel[]
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "home", icon: Home },
  { href: "/requests", label: "requests", icon: ClipboardList },
  {
    href: "/dashboard/users",
    label: "users",
    icon: Users,
    // Regular users only see themselves, so the page is not worth a menu item.
    levels: ["super_admin", "department_head"],
  },
  { href: "/dashboard/departments", label: "departments", icon: Building2 },
  {
    href: "/dashboard/permissions",
    label: "permissions",
    icon: ShieldCheck,
    levels: ["super_admin"],
  },
  {
    href: "/dashboard/sla",
    label: "sla",
    icon: Timer,
    // Super admins manage the SLA; department heads view their departments' response times.
    levels: ["super_admin", "department_head"],
  },
  {
    href: "/dashboard/logs",
    label: "logs",
    icon: ScrollText,
    // Super admins see every entry, department heads those about their departments.
    levels: ["super_admin", "department_head"],
  },
]

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join("")
}

type DashboardSidebarProps = {
  user: { full_name: string; email?: string }
  onLogout: () => void
}

/** Blue Denamo Radar brand sidebar; collapses to icons on small screens. */
export function DashboardSidebar({ user, onLogout }: DashboardSidebarProps) {
  const t = useTranslations("dashboard.sidebar")
  const tLevels = useTranslations("access.levels")
  const pathname = usePathname()
  const { level } = useAccess()

  const items = NAV_ITEMS.filter(
    (item) => !item.levels || (level !== null && item.levels.includes(level))
  )

  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`)

  return (
    <aside className="sticky top-0 flex h-svh w-16 shrink-0 flex-col overflow-hidden border-e border-white/15 bg-(--radar-blue) text-white md:w-60">
      <div
        aria-hidden
        className="pointer-events-none absolute -start-24 -bottom-32 size-72 rounded-full border border-white/10 bg-white/[.03]"
      />

      <Link
        href="/dashboard"
        aria-label="Denamo Radar"
        className="relative flex items-center justify-center border-b border-white/15 px-3 py-5 outline-none focus-visible:ring-4 focus-visible:ring-white/30 md:justify-start md:px-5"
      >
        {/* Collapsed (icons only): just the speed lines mark */}
        <RadarSpeedLines className="h-3 md:hidden" />

        {/* Same lockup as the login brand panel: "Denamo", then the speed lines left of "Radar" */}
        <span
          dir="ltr"
          className="hidden flex-col font-(family-name:--font-display) text-[26px] leading-[.92] font-black tracking-[-.01em] uppercase italic md:flex"
        >
          <span>Denamo</span>
          <span className="flex items-center gap-2">
            <RadarSpeedLines />
            <span>Radar</span>
          </span>
        </span>
      </Link>

      <nav
        aria-label={t("navigation")}
        className="relative flex-1 overflow-y-auto p-2.5 md:p-3"
      >
        <ul className="flex flex-col gap-1">
          {items.map(({ href, label, icon: Icon }) => {
            const active = isActive(href)

            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  title={t(label)}
                  className={cn(
                    "relative flex items-center justify-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors outline-none focus-visible:ring-4 focus-visible:ring-white/30 md:justify-start",
                    active
                      ? "bg-white/15 text-white before:absolute before:inset-y-2 before:start-0 before:w-1 before:rounded-full before:bg-(--radar-red)"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="hidden md:inline">{t(label)}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="relative flex flex-col gap-1 border-t border-white/15 p-2.5 md:p-3">
        <div
          title={user.full_name}
          className="flex items-center justify-center gap-2.5 rounded-full border border-white/20 bg-white/10 p-1 text-[13px] font-semibold md:justify-start md:pe-3.5"
        >
          <span
            aria-hidden
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-bold uppercase"
          >
            {initials(user.full_name)}
          </span>
          <span className="hidden min-w-0 flex-col md:flex">
            <span className="truncate">{user.full_name}</span>
            {level ? (
              <span className="truncate text-[11px] font-medium text-white/70">
                {tLevels(`${level}.name`)}
              </span>
            ) : null}
          </span>
        </div>
        <button
          type="button"
          onClick={onLogout}
          title={t("logout")}
          className="flex w-full items-center justify-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/75 transition-colors outline-none hover:bg-white/10 hover:text-white focus-visible:ring-4 focus-visible:ring-white/30 md:justify-start"
        >
          <LogOut className="size-4 shrink-0 rtl:rotate-180" />
          <span className="hidden md:inline">{t("logout")}</span>
        </button>
      </div>
    </aside>
  )
}
