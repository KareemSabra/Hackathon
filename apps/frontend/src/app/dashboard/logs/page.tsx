import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { ModulePage } from "@/features/dashboard"
import { LogsView } from "@/features/logs"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("dashboard.metadata")

  return { title: t("logs") }
}

export default async function LogsPage() {
  const t = await getTranslations("dashboard.logs")

  return (
    <ModulePage title={t("title")} description={t("description")}>
      <LogsView />
    </ModulePage>
  )
}
