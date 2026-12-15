"use client"

import { useTranslations } from "next-intl"
import { FileIcon } from "lucide-react"

import type { RequestFile } from "../types"

const isImage = (file: RequestFile) => file.content_type.startsWith("image/")
const isVideo = (file: RequestFile) => file.content_type.startsWith("video/")

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** Images and videos inline, everything else as a download link. */
export function EvidenceGallery({ files }: { files: (RequestFile | null)[] }) {
  const t = useTranslations("requests.details")
  const items = files.filter((file): file is RequestFile => file !== null)

  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("noEvidence")}</p>
  }

  const media = items.filter((file) => isImage(file) || isVideo(file))
  const documents = items.filter((file) => !isImage(file) && !isVideo(file))

  return (
    <div className="flex flex-col gap-3">
      {media.length > 0 ? (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {media.map((file) => (
            <li
              key={file.id}
              className="overflow-hidden rounded-2xl border border-border bg-(--radar-footer)"
            >
              {isImage(file) ? (
                <a href={file.file_url} target="_blank" rel="noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={file.file_url}
                    alt={file.original_file_name}
                    loading="lazy"
                    className="aspect-video w-full object-contain"
                  />
                </a>
              ) : (
                <video
                  src={file.file_url}
                  controls
                  preload="metadata"
                  className="aspect-video w-full bg-black"
                />
              )}
              <p
                dir="ltr"
                className="truncate border-t px-3 py-1.5 text-start text-xs text-muted-foreground"
              >
                {file.original_file_name} · {formatSize(file.file_size)}
              </p>
            </li>
          ))}
        </ul>
      ) : null}

      {documents.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {documents.map((file) => (
            <li key={file.id}>
              <a
                href={file.file_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-xl border border-border bg-(--radar-field) p-3.5 text-sm font-medium transition-colors hover:border-(--radar-blue)/40 hover:bg-accent"
              >
                <FileIcon className="size-4 shrink-0 text-muted-foreground" />
                <span dir="ltr" className="min-w-0 flex-1 truncate text-start">
                  {file.original_file_name}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatSize(file.file_size)}
                </span>
                <span className="shrink-0 text-xs font-bold text-(--radar-heading) underline underline-offset-3">
                  {t("downloadFile")}
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
