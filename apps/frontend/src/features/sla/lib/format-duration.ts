type Unit = "day" | "hour" | "minute"

const part = (locale: string, value: number, unit: Unit) =>
  new Intl.NumberFormat(locale, {
    style: "unit",
    unit,
    unitDisplay: "narrow",
    maximumFractionDigits: 0,
  }).format(value)

/**
 * A length of business time, e.g. "2d 3h", "5h 20m" or "45m". Business days are `dayMinutes` long (the working
 * hours of the company), so a target of 16 working hours reads as "2d" when the day is 8 hours.
 */
export function formatBusinessDuration(
  minutes: number,
  dayMinutes: number | null,
  locale: string
): string {
  const total = Math.round(Math.abs(minutes))

  if (total === 0) return part(locale, 0, "minute")

  const day = dayMinutes && dayMinutes > 0 ? dayMinutes : null
  const days = day ? Math.floor(total / day) : 0
  const afterDays = day ? total - days * day : total
  const hours = Math.floor(afterDays / 60)
  const rest = afterDays % 60

  const parts: string[] = []

  if (days > 0) {
    parts.push(part(locale, days, "day"))
    if (hours > 0) parts.push(part(locale, hours, "hour"))
  } else if (hours > 0) {
    parts.push(part(locale, hours, "hour"))
    if (rest > 0) parts.push(part(locale, rest, "minute"))
  } else {
    parts.push(part(locale, rest, "minute"))
  }

  return parts.join(" ")
}
