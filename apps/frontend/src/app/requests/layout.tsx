import { DashboardShell } from "@/features/dashboard"

export default function RequestsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <DashboardShell>
      <main className="mx-auto flex w-full max-w-[1800px] flex-1 flex-col p-4 pt-16 pb-24 sm:p-6 sm:pt-16 sm:pb-24 lg:p-8 lg:pt-16 lg:pb-24">
        {children}
      </main>
    </DashboardShell>
  )
}
