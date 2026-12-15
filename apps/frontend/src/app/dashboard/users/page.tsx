import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { ModulePage } from "@/features/dashboard"
import { UsersView } from "@/features/users"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("dashboard.metadata")

  return { title: t("users") }
}

export default async function UsersPage() {
  const t = await getTranslations("dashboard.users")

  return (
    <ModulePage title={t("title")} description={t("description")}>
      <UsersView />
    </ModulePage>
  )
}
