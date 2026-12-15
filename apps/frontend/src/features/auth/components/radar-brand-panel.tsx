import { PlusIcon, RadarIcon, TriangleAlertIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils"

/** Brand words stay in English in every language (product name and program tag). */
const PRODUCT_NAME = ["Denamo", "Radar"] as const
const PROGRAM_TAG = "TECH × STAKEHOLDERS"

/** The blue Denamo Radar panel shown beside the sign-up card. */
export function RadarBrandPanel() {
  const t = useTranslations("auth.radar")

  const cards = [
    {
      icon: TriangleAlertIcon,
      title: t("defectTitle"),
      text: t("defectText"),
      highlighted: true,
    },
    { icon: PlusIcon, title: t("featureTitle"), text: t("featureText") },
    { icon: RadarIcon, title: t("trackTitle"), text: t("trackText") },
  ]

  return (
    <section className="relative flex min-h-[620px] flex-[1_1_640px] flex-col justify-between gap-12 overflow-hidden bg-(--radar-blue) px-[clamp(24px,4.5vw,56px)] py-[clamp(28px,4vw,48px)] text-white">
      <RadarScope />

      <div className="relative z-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-[13px] font-semibold tracking-[.04em]">
          <span aria-hidden className="size-2 rounded-full bg-(--radar-red)" />
          <bdi dir="ltr">{PROGRAM_TAG}</bdi>
        </span>
      </div>

      <div className="relative z-10 flex max-w-[560px] flex-col gap-[22px]">
        <h1 className="font-(family-name:--font-display) text-[clamp(54px,7vw,84px)] leading-[.92] font-black tracking-[-.01em] uppercase italic">
          <span className="block">{PRODUCT_NAME[0]}</span>
          {/* The speed lines always sit to the left of "Radar", as in the logo. */}
          <span dir="ltr" className="flex items-center gap-3.5 rtl:justify-end">
            <SpeedLines />
            <span>{PRODUCT_NAME[1]}</span>
          </span>
        </h1>
        <p className="max-w-[470px] text-[17px] text-white/85">{t("lead")}</p>
      </div>

      <ul className="relative z-10 grid max-w-[640px] grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3.5 min-[1140px]:-translate-y-[76px]">
        {cards.map(({ icon: Icon, title, text, highlighted }) => (
          <li
            key={title}
            className="flex flex-col gap-2.5 rounded-[14px] border border-white/15 bg-[rgb(7_10_60/55%)] p-4"
          >
            <span
              className={cn(
                "flex size-9 items-center justify-center rounded-[10px]",
                highlighted ? "bg-(--radar-red)" : "bg-white/15"
              )}
            >
              <Icon aria-hidden className="size-5" />
            </span>
            <strong className="text-[15px] font-bold">{title}</strong>
            <span className="text-[13px] leading-[1.45] text-white/80">
              {text}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** The red speed lines taken from the Denamo logo mark. */
function SpeedLines() {
  return (
    <svg
      aria-hidden
      width="96"
      height="40"
      viewBox="0 0 96 40"
      className="h-[0.48em] w-auto flex-none"
    >
      <path
        d="M96 4 L8 6 L96 9 Z M96 13 L0 15.5 L96 18 Z M96 22 L4 24.5 L96 27 Z M96 31 L14 33.5 L96 36 Z"
        fill="var(--radar-red)"
      />
    </svg>
  )
}

/** Decorative radar: rings, a rotating red sweep and pulsing blips. */
function RadarScope() {
  return (
    <div
      aria-hidden
      className="absolute -end-[260px] -bottom-[280px] size-[760px] rounded-full"
    >
      <div className="absolute inset-0 rounded-full border border-white/15 bg-white/[.025]" />
      <div className="absolute inset-[95px] rounded-full border border-white/15" />
      <div className="absolute inset-[190px] rounded-full border border-white/15" />
      <div className="absolute inset-[285px] rounded-full border border-white/15 bg-white/[.04]" />
      <div className="absolute inset-y-0 left-1/2 w-px bg-white/10" />
      <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
      <div
        className="absolute inset-0 animate-[spin_5s_linear_infinite] rounded-full motion-reduce:animate-none"
        style={{
          background:
            "conic-gradient(from 0deg, rgb(198 54 39 / 0) 0deg, rgb(198 54 39 / 0) 280deg, rgb(198 54 39 / 18%) 330deg, rgb(198 54 39 / 62%) 359deg, rgb(198 54 39 / 0) 360deg)",
        }}
      />
      <div className="absolute top-[calc(50%-7px)] left-[calc(50%-7px)] size-3.5 rounded-full bg-(--radar-red)" />
      <Blip className="top-[26%] left-[30%] size-3 bg-(--radar-red)" />
      <Blip className="top-[58%] left-[22%] size-2.5 bg-white" delayed />
      <div className="absolute top-[14%] left-[44%] size-[9px] rounded-full bg-[#e4e9ec] opacity-85" />
      <div className="absolute top-[34%] left-[64%] size-[9px] rounded-full bg-[#e4e9ec] opacity-60" />
    </div>
  )
}

function Blip({
  className,
  delayed,
}: {
  className: string
  delayed?: boolean
}) {
  return (
    <div className={cn("absolute rounded-full", className)}>
      <div
        className={cn(
          "absolute inset-0 animate-[ping_2.4s_cubic-bezier(0,0,.2,1)_infinite] rounded-full bg-inherit motion-reduce:animate-none",
          delayed && "[animation-delay:.8s]"
        )}
      />
    </div>
  )
}
