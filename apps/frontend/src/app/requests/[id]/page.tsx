import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { RequestDetailsView } from "@/features/requests"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("requests.metadata")

  return { title: t("details") }
}

export default async function RequestDetailsPage({
  params,
}: PageProps<"/requests/[id]">) {
  const { id } = await params

  return <RequestDetailsView id={id} />
}
