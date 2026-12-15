import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { AnalyticsDashboard } from "@/features/analytics"
import { AccountSummary } from "@/features/auth"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.metadata")

  return { title: t("dashboard") }
}

export default function DashboardPage() {
  return (
    <div className="flex flex-1 flex-col bg-(--radar-card)">
      <main className="mx-auto flex w-full max-w-[1800px] flex-1 flex-col gap-8 p-4 pt-16 pb-24 sm:p-6 sm:pt-16 sm:pb-24 lg:p-8 lg:pt-16 lg:pb-24">
        <AccountSummary />
        <AnalyticsDashboard />
      </main>
    </div>
  )
}
