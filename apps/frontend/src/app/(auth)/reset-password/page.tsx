import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { ResetPasswordView } from "@/features/auth"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.metadata")

  return { title: t("resetPassword") }
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>
}) {
  const { token } = await searchParams

  return <ResetPasswordView token={Array.isArray(token) ? token[0] : token} />
}
