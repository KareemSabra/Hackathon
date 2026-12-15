export const SLA_STAGES = [
  "hod_decision",
  "tech_review",
  "assessment",
  "delivery",
] as const
export const SLA_IMPACTS = ["critical", "high", "medium", "low"] as const

export type SlaStage = (typeof SLA_STAGES)[number]
export type SlaImpact = (typeof SLA_IMPACTS)[number]
export type SlaStatusId =
  | "on_track"
  | "at_risk"
  | "breached"
  | "paused"
  | "met"
  | "met_late"

/** Localized enum value as sent by the backend. */
export type SlaOption<T extends string = string> = { id: T; title: string }

/** The most urgent open response time of a request (board cards and lists); `null` once nothing is running. */
export type SlaSummary = {
  status: SlaOption<SlaStatusId>
  stage: SlaOption<SlaStage>
  due_at: string
}

/** One run of a stage's clock, with all times in business minutes. */
export type SlaClock = {
  id: string
  stage: SlaOption<SlaStage>
  attempt: number
  status: SlaOption<SlaStatusId> | null
  is_open: boolean
  is_paused: boolean
  started_at: string
  ended_at: string | null
  due_at: string
  target_minutes: number
  elapsed_minutes: number
  /** Negative once the target has passed. */
  remaining_minutes: number
}

/** `SlaFilter` values of the board and list. */
export const SLA_FILTERS = ["on_track", "at_risk", "breached"] as const
export type SlaFilter = (typeof SLA_FILTERS)[number]

export type SlaSettings = {
  time_zone: string
  /** ISO weekdays: 1 = Monday ... 7 = Sunday. */
  work_days: number[]
  /** `HH:mm` */
  work_start: string
  work_end: string
  at_risk_percent: number
}

export type SlaHoliday = { id: string; day: string; name: string }

export type SlaTarget = {
  stage: SlaOption<SlaStage>
  business_impact: SlaOption<SlaImpact>
  target_hours: number
}

export type SlaTargetPayload = {
  stage: SlaStage
  business_impact: SlaImpact
  target_hours: number
}

export type SlaMessage<T> = { message: string; data: T }
