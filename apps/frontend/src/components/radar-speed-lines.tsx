import { cn } from "@/lib/utils"

/** The red speed lines taken from the Denamo logo mark. Needs the `.radar` scope for its color. */
export function RadarSpeedLines({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      width="96"
      height="40"
      viewBox="0 0 96 40"
      className={cn("h-[0.48em] w-auto flex-none", className)}
    >
      <path
        d="M96 4 L8 6 L96 9 Z M96 13 L0 15.5 L96 18 Z M96 22 L4 24.5 L96 27 Z M96 31 L14 33.5 L96 36 Z"
        fill="var(--radar-red)"
      />
    </svg>
  )
}
