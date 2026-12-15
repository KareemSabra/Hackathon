import { CheckIcon, MailIcon } from "lucide-react"

/** Envelope with a red check, shown once a link has been emailed. */
export function MailSentBadge() {
  return (
    <span className="relative flex size-[72px] items-center justify-center rounded-full bg-(--radar-chip)">
      <MailIcon
        aria-hidden
        strokeWidth={1.8}
        className="size-8 text-(--radar-heading)"
      />
      <span className="absolute -end-0.5 bottom-0.5 flex size-6 items-center justify-center rounded-full border-[3px] border-(--radar-card) bg-(--radar-red)">
        <CheckIcon aria-hidden strokeWidth={3.5} className="size-3 text-white" />
      </span>
    </span>
  )
}
