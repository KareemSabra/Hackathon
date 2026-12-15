import type { ReactNode } from "react"

import { pageTitleClassName } from "@/lib/radar-styles"

type ModulePageProps = {
  title: string
  description?: string
  children?: ReactNode
}

/** Common header and spacing for every dashboard module page. */
export function ModulePage({ title, description, children }: ModulePageProps) {
  return (
    <main className="mx-auto w-full max-w-[1800px] flex-1 p-4 pt-16 sm:p-6 sm:pt-16 lg:p-8 lg:pt-16">
      <header className="mb-6">
        <h1 className={pageTitleClassName}>{title}</h1>
        {description ? (
          <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
        ) : null}
      </header>
      {children}
    </main>
  )
}
