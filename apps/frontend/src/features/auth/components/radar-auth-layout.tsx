import type { ReactNode } from "react"
import { useTranslations } from "next-intl"

import { cn } from "@/lib/utils"

import { RadarBrandPanel } from "./radar-brand-panel"

/** Denamo Radar auth shell (login, sign-up, reset password): the blue brand panel beside the form side. */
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
  /** The step the user is on: 1 = verify email, 2 = create / reset password. Omit for no progress bar (login). */
  activeStep?: 1 | 2
  /** Which journey the progress bar describes. */
  flow?: "signUp" | "resetPassword"
  children: ReactNode
  footer?: ReactNode
}

/** The white auth card, with the two-step progress bar on top when `activeStep` is given. */
export function RadarCard({
  activeStep,
  flow = "signUp",
  children,
  footer,
}: RadarCardProps) {
  const t = useTranslations("auth.radar")
  const steps =
    flow === "signUp"
      ? [t("stepVerify"), t("stepPassword")]
      : [t("stepVerify"), t("stepNewPassword")]

  return (
    <div className="w-full max-w-[468px] overflow-hidden rounded-[22px] border border-border bg-(--radar-card) shadow-(--radar-shadow)">
      <div className="flex flex-col gap-[22px] px-6 pt-8 pb-[30px] sm:px-9">
        {activeStep ? (
          <ol
            aria-label={
              flow === "signUp" ? t("stepsLabel") : t("resetStepsLabel")
            }
            className="flex gap-2"
          >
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
        ) : null}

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

/** Text field look shared by the Radar forms. */
export const radarFieldClassName =
  "h-[50px] rounded-xl border-[1.5px] border-(--radar-field-border) bg-(--radar-field) px-4 text-[15px] text-foreground focus-visible:border-(--radar-red) focus-visible:ring-4 focus-visible:ring-(--radar-red)/20 md:text-[15px] dark:bg-(--radar-field)"

/** The red call-to-action button of the Radar forms. */
export const radarSubmitClassName =
  "h-[54px] gap-2.5 rounded-xl bg-(--radar-red) text-base font-bold text-white hover:bg-(--radar-red-hover)"

/** Card heading: heavy italic Archivo in English, Cairo in Arabic. */
export function RadarCardTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-[30px] leading-[1.1] font-extrabold text-(--radar-heading) ltr:italic">
      {children}
    </h2>
  )
}
