import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { VerifyLinkView } from "@/features/auth"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.metadata")

  return { title: t("verify") }
}

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>
}) {
  const { token } = await searchParams

  return <VerifyLinkView token={Array.isArray(token) ? token[0] : token} />
}
