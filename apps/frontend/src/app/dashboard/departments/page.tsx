import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { ModulePage } from "@/features/dashboard"
import { DepartmentsView } from "@/features/departments"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("dashboard.metadata")

  return { title: t("departments") }
}

export default async function DepartmentsPage() {
  const t = await getTranslations("dashboard.departments")

  return (
    <ModulePage title={t("title")} description={t("description")}>
      <DepartmentsView />
    </ModulePage>
  )
}
