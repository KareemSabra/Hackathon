"use client"

import { useEffect, type ReactNode } from "react"
import { useRouter } from "next/navigation"

import { useAuthSession } from "@/features/auth"

import { DashboardSidebar } from "./dashboard-sidebar"

/** Authenticated layout: sidebar navigation plus page content; redirects to login without a session. */
export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { session, isLoading, logout } = useAuthSession()

  useEffect(() => {
    if (!isLoading && !session) router.replace("/login")
  }, [isLoading, session, router])

  if (!session) return null

  return (
    <div className="flex min-h-svh bg-muted/30">
      <DashboardSidebar onLogout={logout} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
