"use client"

type RankedListProps = {
  items: { id: string; name: string; total: number }[]
}

/** Numbered list with a proportional bar behind each row (top requesters). */
export function RankedList({ items }: RankedListProps) {
  const max = Math.max(...items.map((item) => item.total), 1)

  return (
    <ol className="flex flex-col gap-3">
      {items.map((item, index) => (
        <li key={item.id} className="flex items-center gap-3">
          <span
            aria-hidden
            className="flex size-7 shrink-0 items-center justify-center rounded-full bg-(--radar-chip) text-xs font-extrabold text-(--radar-chip-foreground)"
          >
            {index + 1}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="truncate font-semibold">{item.name}</span>
              <span className="font-bold tabular-nums">{item.total}</span>
            </div>
            <span className="h-1.5 overflow-hidden rounded-full bg-(--radar-chip)">
              <span
                className="block h-full rounded-full bg-(--radar-red)"
                style={{ width: `${(item.total / max) * 100}%` }}
              />
            </span>
          </div>
        </li>
      ))}
    </ol>
  )
}
