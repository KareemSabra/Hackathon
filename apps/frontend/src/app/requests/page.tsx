import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { RequestsBoardView } from "@/features/requests"
import { SLA_FILTERS } from "@/features/sla"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("requests.metadata")

  return { title: t("board") }
}

export default async function RequestsPage({
  searchParams,
}: PageProps<"/requests">) {
  const { tab, sla } = await searchParams

  return (
    <RequestsBoardView
      tab={tab === "drafts" ? "drafts" : "board"}
      sla={SLA_FILTERS.find((filter) => filter === sla)}
    />
  )
}
