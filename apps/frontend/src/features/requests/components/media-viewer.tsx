"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  PlayIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

export type MediaItem = {
  id: string
  name: string
  url: string
  contentType: string
}

export const isImageType = (contentType: string) => contentType.startsWith("image/")
export const isVideoType = (contentType: string) => contentType.startsWith("video/")
export const isMediaType = (contentType: string) =>
  isImageType(contentType) || isVideoType(contentType)

/** Square preview of a screenshot or screen recording; opens the viewer on click. */
export function MediaThumbnail({
  item,
  onOpen,
  className,
}: {
  item: MediaItem
  onOpen: () => void
  className?: string
}) {
  const t = useTranslations("requests.media")

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={t("open", { name: item.name })}
      title={item.name}
      className={cn(
        "group relative block overflow-hidden rounded-xl border border-border bg-(--radar-footer) outline-none focus-visible:ring-4 focus-visible:ring-(--radar-red)/20",
        className
      )}
    >
      {isImageType(item.contentType) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.url}
          alt=""
          loading="lazy"
          className="size-full object-cover transition-transform duration-200 group-hover:scale-105"
        />
      ) : (
        <>
          <video
            src={`${item.url}#t=0.1`}
            muted
            playsInline
            preload="metadata"
            className="size-full bg-black object-cover"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-black/25">
            <span className="flex size-10 items-center justify-center rounded-full bg-white/90 text-(--radar-blue) shadow">
              <PlayIcon aria-hidden className="ms-0.5 size-5 fill-current" />
            </span>
          </span>
        </>
      )}
    </button>
  )
}

/** Full-size viewer for screenshots and screen recordings, with previous / next. */
export function MediaViewer({
  items,
  index,
  onIndexChange,
  onClose,
}: {
  items: MediaItem[]
  index: number | null
  onIndexChange: (index: number) => void
  onClose: () => void
}) {
  const t = useTranslations("requests.media")
  const item = index === null ? null : items[index]
  const hasMany = items.length > 1

  const step = (delta: number) => {
    if (index === null) return
    onIndexChange((index + delta + items.length) % items.length)
  }

  useEffect(() => {
    if (index === null || !hasMany) return

    const onKey = (event: KeyboardEvent) => {
      const rtl = document.documentElement.dir === "rtl"

      if (event.key === "ArrowRight") onIndexChange((index + (rtl ? -1 : 1) + items.length) % items.length)
      if (event.key === "ArrowLeft") onIndexChange((index + (rtl ? 1 : -1) + items.length) % items.length)
    }

    window.addEventListener("keydown", onKey)

    return () => window.removeEventListener("keydown", onKey)
  }, [index, hasMany, items.length, onIndexChange])

  return (
    <Dialog open={item !== null} onOpenChange={(open) => (open ? null : onClose())}>
      <DialogContent className="flex max-h-[92svh] flex-col gap-3 p-3 sm:max-w-5xl sm:p-4">
        {item ? (
          <>
            <div className="flex items-center gap-3 pe-9">
              <DialogTitle
                dir="ltr"
                className="min-w-0 flex-1 truncate text-start text-sm font-bold"
              >
                {item.name}
              </DialogTitle>
              {hasMany ? (
                <span className="shrink-0 text-xs font-semibold text-muted-foreground tabular-nums">
                  {t("position", { current: (index ?? 0) + 1, total: items.length })}
                </span>
              ) : null}
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer"
                download={item.name}
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-(--radar-heading) underline-offset-3 hover:underline"
              >
                <DownloadIcon aria-hidden className="size-3.5" />
                {t("download")}
              </a>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl bg-black/90">
              {isImageType(item.contentType) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={item.id}
                  src={item.url}
                  alt={item.name}
                  className="max-h-[78svh] w-auto max-w-full object-contain"
                />
              ) : (
                <video
                  key={item.id}
                  src={item.url}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[78svh] w-full"
                />
              )}

              {hasMany ? (
                <>
                  <ViewerArrow side="start" label={t("previous")} onClick={() => step(-1)} />
                  <ViewerArrow side="end" label={t("next")} onClick={() => step(1)} />
                </>
              ) : null}
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

function ViewerArrow({
  side,
  label,
  onClick,
}: {
  side: "start" | "end"
  label: string
  onClick: () => void
}) {
  const Icon = side === "start" ? ChevronLeftIcon : ChevronRightIcon

  return (
    <Button
      type="button"
      size="icon"
      variant="secondary"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "absolute top-1/2 size-10 -translate-y-1/2 rounded-full bg-white/90 text-(--radar-blue) shadow hover:bg-white",
        side === "start" ? "start-3" : "end-3"
      )}
    >
      <Icon aria-hidden className="size-5 rtl:rotate-180" />
    </Button>
  )
}

/** Viewer state helper: which item is open, if any. */
export function useMediaViewer() {
  const [index, setIndex] = useState<number | null>(null)

  return { index, open: setIndex, close: () => setIndex(null) }
}
