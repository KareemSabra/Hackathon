import type { AuditLog } from "./types"

/** First block of a uuid, enough to tell records apart at a glance. */
export function shortId(id: string) {
  return id.split("-")[0] ?? id
}

/** The changed record's current name, or the one saved with the log if it is gone. */
export function recordName(log: AuditLog) {
  return log.record.label ?? log.subject
}

/** Badge look per action, shared by the list and the details sheet. */
const ACTION_VARIANT = {
  create: "secondary",
  delete: "destructive",
  deactivate: "destructive",
  activate: "default",
  update: "outline",
  assign: "outline",
  close: "outline",
  reopen: "outline",
} as const

export type ActionVariant = (typeof ACTION_VARIANT)[keyof typeof ACTION_VARIANT]

export function actionVariant(actionId: string | undefined): ActionVariant {
  return actionId && actionId in ACTION_VARIANT
    ? ACTION_VARIANT[actionId as keyof typeof ACTION_VARIANT]
    : "outline"
}

/** Dot colour of the action shown in the blue details header. */
export function actionTone(actionId: string | undefined) {
  switch (actionVariant(actionId)) {
    case "destructive":
      return "bg-(--radar-red)"
    case "secondary":
      return "bg-emerald-400"
    case "default":
      return "bg-sky-300"
    default:
      return "bg-white/70"
  }
}
