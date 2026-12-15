"use client"

import { useEffect, useEffectEvent, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import { FileIcon, LoaderCircleIcon, UploadCloudIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useErrorMessage } from "@/hooks/use-error-message"
import { cn } from "@/lib/utils"

import { requestsService } from "../services/requests-service"
import type { UploadedFile } from "../types/schemas"

import {
  isMediaType,
  MediaThumbnail,
  MediaViewer,
  useMediaViewer,
  type MediaItem,
} from "./media-viewer"

type Rules = {
  readonly maxFiles: number
  readonly maxSizeMB: number
  readonly extensions: readonly string[]
}

type Pending = {
  key: string
  file: File
  status: "uploading" | "error"
  message?: string
}

type FileUploaderProps = {
  id: string
  token: string | null
  referenceType: "request_evidence" | "request_supporting"
  rules: Rules
  value: UploadedFile[]
  onChange: (files: UploadedFile[]) => void
  onBusyChange: (busy: boolean) => void
  label: string
  invalid?: boolean
}

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function FileUploader({
  id,
  token,
  referenceType,
  rules,
  value,
  onChange,
  onBusyChange,
  label,
  invalid,
}: FileUploaderProps) {
  const t = useTranslations("requests.upload")
  const errorMessage = useErrorMessage()
  const inputRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<Pending[]>([])
  const [problems, setProblems] = useState<string[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const viewer = useMediaViewer()

  // Uploaded screenshots / recordings can be opened full size before submitting
  const media: MediaItem[] = value.flatMap((file) =>
    file.url && file.content_type && isMediaType(file.content_type)
      ? [{ id: file.id, name: file.name, url: file.url, contentType: file.content_type }]
      : []
  )

  // Parallel uploads finish in any order, so they append to the latest value.
  const latest = useRef(value)

  useEffect(() => {
    latest.current = value
  }, [value])

  const reportBusy = useEffectEvent(onBusyChange)
  const isBusy = pending.some((item) => item.status === "uploading")

  useEffect(() => {
    reportBusy(isBusy)
  }, [isBusy])

  const upload = async (item: Pending) => {
    try {
      const response = await requestsService.upload(token!, item.file, referenceType)

      onChange([
        ...latest.current,
        {
          id: response.id,
          name: response.original_file_name,
          size: response.file_size,
          url: response.file_url,
          content_type: response.content_type,
        },
      ])
      setPending((current) => current.filter((entry) => entry.key !== item.key))
    } catch (error) {
      setPending((current) =>
        current.map((entry) =>
          entry.key === item.key
            ? { ...entry, status: "error", message: errorMessage(error) }
            : entry
        )
      )
    }
  }

  function addFiles(files: FileList | null) {
    if (!files || files.length === 0 || !token) return

    const messages: string[] = []
    const accepted: Pending[] = []
    let slots =
      rules.maxFiles -
      value.length -
      pending.filter((item) => item.status === "uploading").length

    for (const file of Array.from(files)) {
      const extension = file.name.split(".").pop()?.toLowerCase() ?? ""

      if (!rules.extensions.includes(extension)) {
        messages.push(t("wrongType", { name: file.name }))
      } else if (file.size > rules.maxSizeMB * 1024 * 1024) {
        messages.push(
          t("tooLarge", { name: file.name, maxSize: rules.maxSizeMB })
        )
      } else if (slots <= 0) {
        messages.push(t("tooMany", { maxFiles: rules.maxFiles }))
        break
      } else {
        slots -= 1
        accepted.push({
          key: `${file.name}-${file.size}-${crypto.randomUUID()}`,
          file,
          status: "uploading",
        })
      }
    }

    setProblems([...new Set(messages)])

    if (accepted.length === 0) return

    setPending((current) => [
      ...current.filter((item) => item.status === "uploading"),
      ...accepted,
    ])
    accepted.forEach((item) => void upload(item))
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        id={id}
        aria-label={label}
        data-invalid={invalid || undefined}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setIsDragging(false)
          addFiles(event.dataTransfer.files)
        }}
        className={cn(
          "flex flex-col items-center gap-1.5 rounded-2xl border-[1.5px] border-dashed border-(--radar-field-border) bg-(--radar-field) px-4 py-8 text-center text-sm text-muted-foreground transition-colors outline-none hover:border-(--radar-red) hover:bg-(--radar-red)/5 focus-visible:border-(--radar-red) focus-visible:ring-4 focus-visible:ring-(--radar-red)/20",
          isDragging && "border-(--radar-red) bg-(--radar-red)/5",
          invalid && "border-destructive"
        )}
      >
        <span
          aria-hidden
          className="mb-1 flex size-12 items-center justify-center rounded-2xl bg-(--radar-chip) text-(--radar-chip-foreground)"
        >
          <UploadCloudIcon className="size-6" />
        </span>
        <span className="text-[15px] font-bold text-foreground">{label}</span>
        <span className="font-medium">{t("dropHere")}</span>
        <span className="text-xs">
          {t("limits", {
            maxFiles: rules.maxFiles,
            maxSize: rules.maxSizeMB,
            extensions: rules.extensions.join(", "),
          })}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        accept={rules.extensions.map((extension) => `.${extension}`).join(",")}
        onChange={(event) => {
          addFiles(event.target.files)
          event.target.value = ""
        }}
      />

      {problems.length > 0 ? (
        <ul role="alert" className="flex flex-col gap-0.5 text-sm text-destructive">
          {problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      ) : null}

      {value.length > 0 || pending.length > 0 ? (
        <ul className="flex flex-col gap-1.5">
          {value.map((file) => {
            const mediaIndex = media.findIndex((item) => item.id === file.id)

            return (
            <li
              key={file.id}
              className="flex items-center gap-3 rounded-xl border border-border bg-(--radar-field) py-2 ps-2 pe-3.5 text-sm font-medium"
            >
              {mediaIndex >= 0 ? (
                <MediaThumbnail
                  item={media[mediaIndex]}
                  onOpen={() => viewer.open(mediaIndex)}
                  className="size-12 shrink-0 rounded-lg"
                />
              ) : (
                <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-(--radar-chip) text-(--radar-chip-foreground)">
                  <FileIcon aria-hidden className="size-5" />
                </span>
              )}
              <span dir="ltr" className="min-w-0 flex-1 truncate text-start">
                {file.name}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {formatSize(file.size)}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={t("remove")}
                onClick={() => onChange(value.filter((item) => item.id !== file.id))}
              >
                <XIcon />
              </Button>
            </li>
            )
          })}
          {pending.map((item) => (
            <li
              key={item.key}
              className="flex items-center gap-2 rounded-xl border border-border bg-(--radar-field) px-3.5 py-2 text-sm font-medium"
            >
              <span dir="ltr" className="min-w-0 flex-1 truncate text-start">
                {item.file.name}
              </span>
              {item.status === "uploading" ? (
                <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                  <LoaderCircleIcon className="size-3.5 animate-spin" />
                  {t("uploading")}
                </span>
              ) : (
                <>
                  <span className="shrink-0 text-xs text-destructive">
                    {item.message || t("failed")}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => {
                      setPending((current) =>
                        current.map((entry) =>
                          entry.key === item.key
                            ? { ...entry, status: "uploading", message: undefined }
                            : entry
                        )
                      )
                      void upload(item)
                    }}
                  >
                    {t("retry")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={t("remove")}
                    onClick={() =>
                      setPending((current) =>
                        current.filter((entry) => entry.key !== item.key)
                      )
                    }
                  >
                    <XIcon />
                  </Button>
                </>
              )}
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
