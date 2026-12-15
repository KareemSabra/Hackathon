import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { SlaOverview } from "@/features/analytics"
import { ModulePage } from "@/features/dashboard"
import { SlaSettingsView } from "@/features/sla"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("dashboard.metadata")

  return { title: t("sla") }
}

export default async function SlaPage() {
  const t = await getTranslations("dashboard.sla")

  return (
    <ModulePage title={t("title")} description={t("description")}>
      <SlaSettingsView overview={<SlaOverview />} />
    </ModulePage>
  )
}
