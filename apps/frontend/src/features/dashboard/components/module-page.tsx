import type { ReactNode } from "react"

type ModulePageProps = {
  title: string
  description?: string
  children?: ReactNode
}

/** Common header and spacing for every dashboard module page. */
export function ModulePage({ title, description, children }: ModulePageProps) {
  return (
    <main className="p-6 pt-16 md:p-8 md:pt-16">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {description ? (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        ) : null}
      </header>
      {children}
    </main>
  )
}
