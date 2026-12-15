/** Shared Denamo Radar look for the requests screens (same language as the auth cards). */

/** Text input / textarea / select trigger. */
export const fieldClassName =
  "rounded-xl border-[1.5px] border-(--radar-field-border) bg-(--radar-field) px-3.5 text-sm text-foreground placeholder:text-muted-foreground/80 hover:border-(--radar-blue)/40 focus-visible:border-(--radar-red) focus-visible:ring-4 focus-visible:ring-(--radar-red)/20 aria-invalid:border-destructive aria-invalid:ring-4 aria-invalid:ring-destructive/15 md:text-sm dark:bg-(--radar-field) dark:hover:border-white/30"

export const inputClassName = `h-11 ${fieldClassName}`

export const textareaClassName = `min-h-24 py-3 ${fieldClassName}`

export const selectTriggerClassName = `data-[size=default]:h-11 py-0 ${fieldClassName}`

/**
 * Select popup. The popup renders in a portal outside the page's `.radar` scope, so it opts in to
 * the brand tokens itself and swaps the default dark glass for a solid brand surface.
 */
export const selectPopupClassName =
  "radar radar-app rounded-xl bg-(color:--radar-card) p-1 text-foreground shadow-lg ring-1 ring-border before:hidden **:data-[slot$=-item]:rounded-lg **:data-[slot$=-item]:py-2 **:data-[slot$=-item]:font-semibold **:data-[slot$=-item]:focus:bg-(color:--radar-chip) **:data-[slot$=-item]:data-highlighted:bg-(color:--radar-chip)"

/** Red call-to-action button. */
export const primaryButtonClassName =
  "h-11 gap-2 rounded-xl bg-(--radar-red) px-5 text-sm font-bold text-white hover:bg-(--radar-red-hover) has-data-[icon=inline-end]:pe-4 has-data-[icon=inline-start]:ps-4"

/** Quiet bordered button. */
export const outlineButtonClassName =
  "h-11 gap-2 rounded-xl border-[1.5px] border-(--radar-field-border) bg-(--radar-card) px-5 text-sm font-bold text-(--radar-heading) hover:bg-muted dark:border-(--radar-field-border) dark:bg-(--radar-card) dark:hover:bg-muted has-data-[icon=inline-end]:pe-4 has-data-[icon=inline-start]:ps-4"

/** Borderless text button. */
export const ghostButtonClassName =
  "h-11 gap-2 rounded-xl px-4 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground has-data-[icon=inline-start]:ps-3"

/** White surface used by cards and sections. */
export const surfaceClassName =
  "rounded-2xl border border-border bg-(--radar-card) shadow-[0_1px_2px_rgb(17_22_117/6%),0_8px_24px_-12px_rgb(17_22_117/12%)] dark:shadow-none"

/** Heavy italic Archivo heading (Cairo, upright, in Arabic). */
export const pageTitleClassName =
  "text-[clamp(26px,3.2vw,36px)] leading-[1.1] font-extrabold text-(--radar-heading) ltr:italic"

/** Small bold heading inside a section card. */
export const sectionTitleClassName =
  "flex items-center gap-2.5 text-lg leading-tight font-extrabold text-(--radar-heading) before:h-5 before:w-1 before:rounded-full before:bg-(--radar-red)"

/** Error / info boxes. */
export const alertClassName =
  "flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm leading-relaxed"

export const errorAlertClassName = `${alertClassName} border-destructive/30 bg-destructive/10 text-destructive`

/** Square icon button (refresh, row actions' bigger siblings). */
export const iconButtonClassName =
  "size-11 rounded-xl border-[1.5px] border-(--radar-field-border) bg-(--radar-card) text-(--radar-heading) hover:bg-muted dark:border-(--radar-field-border) dark:bg-(--radar-card) dark:hover:bg-muted"

/** Small bordered button (pagination). */
export const smallOutlineButtonClassName =
  "h-9 gap-1.5 rounded-xl border-[1.5px] border-(--radar-field-border) bg-(--radar-card) px-3 text-[13px] font-bold text-(--radar-heading) hover:bg-muted dark:border-(--radar-field-border) dark:bg-(--radar-card) dark:hover:bg-muted"
