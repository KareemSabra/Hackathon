import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { EditRequestView } from "@/features/requests"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("requests.metadata")

  return { title: t("edit") }
}

export default async function EditRequestPage({
  params,
}: PageProps<"/requests/[id]/edit">) {
  const { id } = await params

  return <EditRequestView id={id} />
}
