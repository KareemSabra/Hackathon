import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { PermissionsView } from "@/features/access"
import { ModulePage } from "@/features/dashboard"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("dashboard.metadata")

  return { title: t("permissions") }
}

export default async function PermissionsPage() {
  const t = await getTranslations("dashboard.permissions")

  return (
    <ModulePage title={t("title")} description={t("description")}>
      <PermissionsView />
    </ModulePage>
  )
}
