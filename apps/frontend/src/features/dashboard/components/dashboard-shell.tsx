"use client"

import { useEffect, type ReactNode } from "react"
import { useRouter } from "next/navigation"

import { AccessProvider } from "@/features/access"
import { AssistantChat } from "@/features/assistant"
import { useAuthSession } from "@/features/auth"

import { DashboardSidebar } from "./dashboard-sidebar"
import { NewRequestFab } from "./new-request-fab"

/**
 * Authenticated layout in the Denamo Radar look: brand sidebar plus page content.
 * Redirects to login without a session. Shared by the dashboard and requests pages.
 */
export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { session, isLoading, logout } = useAuthSession()

  useEffect(() => {
    if (!isLoading && !session) router.replace("/login")
  }, [isLoading, session, router])

  if (!session) return null

  return (
    <AccessProvider>
      <div className="radar radar-app flex min-h-svh bg-(--radar-page) text-foreground">
        <DashboardSidebar user={session.user} onLogout={logout} />
        <div className="flex min-w-0 flex-1 flex-col">{children}</div>
        <NewRequestFab />
        <AssistantChat />
      </div>
    </AccessProvider>
  )
}
