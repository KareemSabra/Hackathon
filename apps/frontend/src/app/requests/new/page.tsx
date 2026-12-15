import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { NewRequestView } from "@/features/requests"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("requests.metadata")

  return { title: t("new") }
}

export default function NewRequestPage() {
  return <NewRequestView />
}
