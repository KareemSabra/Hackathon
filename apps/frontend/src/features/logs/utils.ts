import type { AuditLog } from "./types"

/** First block of a uuid, enough to tell records apart at a glance. */
export function shortId(id: string) {
  return id.split("-")[0] ?? id
}

/** The changed record's current name, or the one saved with the log if it is gone. */
export function recordName(log: AuditLog) {
  return log.record.label ?? log.subject
}
