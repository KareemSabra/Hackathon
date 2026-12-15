import { RequestsHeader } from "@/features/requests"

export default function RequestsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="radar radar-app flex min-h-svh flex-col bg-(--radar-page) text-foreground">
      <RequestsHeader />
      <main className="mx-auto flex w-full max-w-[1800px] flex-1 flex-col px-4 pt-6 pb-10 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  )
}
