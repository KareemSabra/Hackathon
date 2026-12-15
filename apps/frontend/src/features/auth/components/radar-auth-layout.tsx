import type { ReactNode } from "react"
import { useTranslations } from "next-intl"

import { cn } from "@/lib/utils"

import { RadarBrandPanel } from "./radar-brand-panel"

/** Denamo Radar sign-up shell: the blue brand panel beside the form side. */
export function RadarAuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="radar flex min-h-svh flex-wrap bg-(--radar-page) text-foreground">
      <RadarBrandPanel />
      <main className="flex min-w-0 flex-[1_1_480px] items-center justify-center px-4 pt-20 pb-10 sm:px-8">
        {children}
      </main>
    </div>
  )
}

type RadarCardProps = {
  /** The sign-up step the user is on: 1 = verify email, 2 = create password. */
  activeStep: 1 | 2
  children: ReactNode
  footer?: ReactNode
}

/** The white sign-up card with the two-step progress bar on top. */
export function RadarCard({ activeStep, children, footer }: RadarCardProps) {
  const t = useTranslations("auth.radar")
  const steps = [t("stepVerify"), t("stepPassword")]

  return (
    <div className="w-full max-w-[468px] overflow-hidden rounded-[22px] border border-border bg-(--radar-card) shadow-(--radar-shadow)">
      <div className="flex flex-col gap-[22px] px-6 pt-8 pb-[30px] sm:px-9">
        <ol aria-label={t("stepsLabel")} className="flex gap-2">
          {steps.map((label, index) => {
            const step = index + 1
            const reached = step <= activeStep

            return (
              <li
                key={label}
                aria-current={step === activeStep ? "step" : undefined}
                className="flex flex-1 flex-col gap-2"
              >
                <span
                  className={cn(
                    "h-1 rounded-full",
                    step === 1
                      ? "bg-(--radar-red)"
                      : reached
                        ? "bg-(--radar-step-active)"
                        : "bg-border"
                  )}
                />
                <span
                  className={cn(
                    "text-xs font-semibold",
                    reached ? "text-(--radar-heading)" : "text-muted-foreground"
                  )}
                >
                  {step}. {label}
                </span>
              </li>
            )
          })}
        </ol>

        {children}
      </div>

      {footer ? (
        <div className="border-t border-border bg-(--radar-footer) px-6 py-[18px] text-center text-sm text-muted-foreground sm:px-9">
          {footer}
        </div>
      ) : null}
    </div>
  )
}

/** Card heading: heavy italic Archivo in English, Cairo in Arabic. */
export function RadarCardTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-[30px] leading-[1.1] font-extrabold text-(--radar-heading) ltr:italic">
      {children}
    </h2>
  )
}
