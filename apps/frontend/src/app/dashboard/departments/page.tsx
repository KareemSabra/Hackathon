import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { ModulePage } from "@/features/dashboard"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("dashboard.metadata")

  return { title: t("departments") }
}

export default async function DepartmentsPage() {
  const t = await getTranslations("dashboard.departments")

  return <ModulePage title={t("title")} description={t("description")} />
}
