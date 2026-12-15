"use client"

import { useTranslations } from "next-intl"
import { FileIcon } from "lucide-react"

import type { RequestFile } from "../types"

import {
  isMediaType,
  MediaThumbnail,
  MediaViewer,
  useMediaViewer,
  type MediaItem,
} from "./media-viewer"

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** Screenshots and recordings as thumbnails that open full size; other files as download links. */
export function EvidenceGallery({ files }: { files: (RequestFile | null)[] }) {
  const t = useTranslations("requests.details")
  const viewer = useMediaViewer()
  const items = files.filter((file): file is RequestFile => file !== null)

  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("noEvidence")}</p>
  }

  const mediaFiles = items.filter((file) => isMediaType(file.content_type))
  const documents = items.filter((file) => !isMediaType(file.content_type))
  const media: MediaItem[] = mediaFiles.map((file) => ({
    id: file.id,
    name: file.original_file_name,
    url: file.file_url,
    contentType: file.content_type,
  }))

  return (
    <div className="flex flex-col gap-3">
      {media.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {mediaFiles.map((file, index) => (
            <li key={file.id} className="flex min-w-0 flex-col gap-1.5">
              <MediaThumbnail
                item={media[index]}
                onOpen={() => viewer.open(index)}
                className="aspect-video w-full"
              />
              <p
                dir="ltr"
                title={file.original_file_name}
                className="truncate text-start text-xs text-muted-foreground"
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

      <MediaViewer
        items={media}
        index={viewer.index}
        onIndexChange={viewer.open}
        onClose={viewer.close}
      />
    </div>
  )
}
