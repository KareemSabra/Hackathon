export type AnalyticsRange = "7d" | "30d" | "90d" | "365d" | "all"

export type AnalyticsBucket = "day" | "week" | "month"

export type AnalyticsScope = "all" | "team" | "mine"

export type LabelledTotal = { id: string; label: string; total: number }

export type TrendPoint = {
  /** First day of the bucket, `YYYY-MM-DD`. */
  date: string
  defects: number
  features: number
  submitted: number
  completed: number
}

/** One counted group of response times: how many were evaluated and how many missed their target. */
export type SlaShare = { total: number; breached: number }

export type SlaAnalytics = {
  time_zone: string
  /** Length of a business day in minutes. */
  day_minutes: number
  at_risk_percent: number
  /** Percent of finished or overdue responses that met their target; `null` before any was evaluated. */
  compliance_rate: number | null
  evaluated: number
  met: number
  breached: number
  open: number
  at_risk_open: number
  breached_open: number
  stages: {
    id: string
    label: string
    evaluated: number
    breached: number
    compliance_rate: number | null
    avg_hours: number | null
    median_hours: number | null
    target_hours: number | null
  }[]
  by_department: ({ id: string; name: string } & SlaShare)[]
  by_module: ({ id: string; label: string } & SlaShare)[]
  by_impact: ({ id: string; label: string } & SlaShare)[]
  trend: ({ date: string; compliance_rate: number | null } & SlaShare)[]
  breached_now: {
    id: string
    request_id: string
    code: string | null
    title: string | null
    stage: { id: string; label: string }
    due_at: string
    overdue_hours: number
    department: string | null
  }[]
}

export type AnalyticsOverview = {
  range: AnalyticsRange
  bucket: AnalyticsBucket
  generated_at: string
  scope: AnalyticsScope
  kpis: {
    total: number
    previous_total: number
    open: number
    completed: number
    declined: number
    expedited: number
    critical_open: number
    completion_rate: number
    avg_resolution_days: number | null
    avg_approval_hours: number | null
    comments: number
  }
  my_queue: {
    awaiting_my_approval: number
    my_open: number
    my_total: number
    awaiting_my_uat: number
    drafts: number
    sla_at_risk: number
    sla_breached: number
  }
  sla: SlaAnalytics
  trend: TrendPoint[]
  by_status: LabelledTotal[]
  by_type: LabelledTotal[]
  by_impact: LabelledTotal[]
  by_module: {
    id: string
    label: string
    defects: number
    features: number
    total: number
  }[]
  by_department: { id: string; name: string; total: number; completed: number }[]
  top_requesters: { id: string; name: string; total: number }[]
  aging: { id: "week" | "two_weeks" | "month" | "older"; total: number }[]
  defects: {
    frequency: LabelledTotal[]
    scope: LabelledTotal[]
    workaround: LabelledTotal[]
    browser: LabelledTotal[]
  }
  recent_activity: {
    id: string
    request_id: string
    code: string | null
    title: string | null
    from_status: { id: string; label: string } | null
    to_status: { id: string; label: string }
    changed_by: string
    at: string
  }[]
  organization: {
    users_total: number
    users_active: number
    users_verified: number
    users_joined: number
    departments_total: number
    users_by_department: { id: string; name: string; total: number }[]
  } | null
}
