import type { ReactNode } from "react"

import { PageBanner } from "@/components/page-banner"

type ModulePageProps = {
  title: string
  description?: string
  children?: ReactNode
}

/** Common blue header and spacing for every dashboard module page. */
export function ModulePage({ title, description, children }: ModulePageProps) {
  return (
    // Bottom padding keeps the last row and pagination clear of the floating "New request" button
    <main className="mx-auto flex w-full max-w-[1800px] flex-1 flex-col gap-6 p-4 pt-16 pb-28 sm:p-6 sm:pt-16 sm:pb-28 lg:p-8 lg:pt-16 lg:pb-28">
      <PageBanner title={title} description={description} />
      {children}
    </main>
  )
}
