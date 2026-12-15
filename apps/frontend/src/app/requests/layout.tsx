import { RequestsHeader } from "@/features/requests"

export default function RequestsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-[1800px] flex-col gap-6 px-4 py-4 sm:px-6">
      <RequestsHeader />
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  )
}
