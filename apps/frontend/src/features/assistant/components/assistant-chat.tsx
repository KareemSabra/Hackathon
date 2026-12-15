"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { useTranslations } from "next-intl"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport, getToolName, isToolUIPart, type UIMessage } from "ai"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import {
  CheckIcon,
  LoaderCircleIcon,
  RotateCcwIcon,
  SendHorizontalIcon,
  SparklesIcon,
  SquareIcon,
  SquarePenIcon,
  XIcon,
} from "lucide-react"

import { getStoredAccessToken, useAuthSession } from "@/features/auth"
import { API_URL, getLanguage } from "@/lib/api-client"
import { cn } from "@/lib/utils"

const SUGGESTIONS = ["summary", "breached", "bottleneck", "compare"] as const

/** Keeps the conversation short enough for the backend limit (it accepts 40 messages). */
const MAX_MESSAGES = 39

const TOOL_NAMES = ["get_analytics_overview", "search_requests", "get_request_details", "get_sla_policy"] as const
type ToolName = (typeof TOOL_NAMES)[number]
const isKnownTool = (name: string): name is ToolName => (TOOL_NAMES as readonly string[]).includes(name)

/** The token and language are read on every request, so a refreshed session or a language switch just works. */
const transport = new DefaultChatTransport({
  api: `${API_URL}/assistant/chat`,
  headers: (): Record<string, string> => {
    const token = getStoredAccessToken()

    return {
      "Accept-Language": getLanguage(),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }
  },
  prepareSendMessagesRequest: ({ messages }) => ({
    body: { messages: messages.slice(-MAX_MESSAGES) },
  }),
})

/** Floating "Radar Assistant" chat: answers questions about the requests, analytics and SLAs the user can see. */
export function AssistantChat() {
  const t = useTranslations("assistant")
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {isOpen ? <AssistantPanel onClose={() => setIsOpen(false)} /> : null}

      <button
        type="button"
        aria-label={isOpen ? t("close") : t("open")}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="fixed end-5 bottom-20 z-40 flex size-12 items-center justify-center rounded-full bg-(--radar-blue) text-white shadow-[0_10px_30px_-8px_rgb(17_22_117/60%)] transition-transform outline-none hover:scale-105 focus-visible:ring-4 focus-visible:ring-(--radar-blue)/30 sm:end-8 sm:bottom-24"
      >
        {isOpen ? <XIcon className="size-5" /> : <SparklesIcon className="size-5" />}
      </button>
    </>
  )
}

function AssistantPanel({ onClose }: { onClose: () => void }) {
  const t = useTranslations("assistant")
  const { session } = useAuthSession()
  const [input, setInput] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const { messages, sendMessage, status, error, stop, regenerate, setMessages, clearError } =
    useChat({ id: "radar-assistant", transport })

  const isBusy = status === "submitted" || status === "streaming"

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
  }, [messages, status])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)

    return () => window.removeEventListener("keydown", onKeyDown)
  }, [onClose])

  const send = (text: string) => {
    const value = text.trim()
    if (!value || isBusy) return

    clearError()
    void sendMessage({ text: value })
    setInput("")
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    send(input)
  }

  const firstName = session?.user.full_name.split(" ")[0] ?? ""

  return (
    <section
      role="dialog"
      aria-label={t("title")}
      className="fixed inset-x-3 bottom-36 z-50 flex max-h-[calc(100svh-10rem)] flex-col overflow-hidden rounded-2xl border border-border bg-(--radar-card) shadow-2xl sm:inset-x-auto sm:end-8 sm:bottom-40 sm:h-[620px] sm:w-[420px]"
    >
      <header className="flex items-center gap-3 bg-(--radar-blue) px-4 py-3 text-white">
        <span className="flex size-8 items-center justify-center rounded-full bg-white/15">
          <SparklesIcon className="size-4" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="text-sm leading-tight font-extrabold">{t("title")}</h2>
          <p className="truncate text-xs text-white/75">{t("subtitle")}</p>
        </div>
        {messages.length > 0 ? (
          <button
            type="button"
            aria-label={t("newChat")}
            title={t("newChat")}
            onClick={() => {
              stop()
              setMessages([])
              clearError()
            }}
            className="rounded-lg p-1.5 text-white/80 outline-none hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <SquarePenIcon className="size-4" />
          </button>
        ) : null}
        <button
          type="button"
          aria-label={t("close")}
          onClick={onClose}
          className="rounded-lg p-1.5 text-white/80 outline-none hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <XIcon className="size-4" />
        </button>
      </header>

      <div ref={scrollRef} className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4" aria-live="polite">
        <AssistantBubble>
          <p>{t("greeting", { name: firstName })}</p>
        </AssistantBubble>

        {messages.length === 0 ? (
          <div className="flex flex-col gap-2">
            {SUGGESTIONS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => send(t(`suggestions.${key}`))}
                className="rounded-xl border border-(--radar-field-border) px-3 py-2 text-start text-[13px] font-semibold text-(--radar-heading) transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-(--radar-blue)/40"
              >
                {t(`suggestions.${key}`)}
              </button>
            ))}
          </div>
        ) : null}

        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}

        {status === "submitted" ? (
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <LoaderCircleIcon className="size-3.5 animate-spin" />
            {t("thinking")}
          </p>
        ) : null}

        {error ? (
          <div className="flex flex-col items-start gap-2 rounded-xl border border-(--radar-red)/30 bg-(--radar-red)/5 px-3 py-2 text-[13px] text-(--radar-red)">
            <span>{errorText(error) ?? t("error")}</span>
            <button
              type="button"
              onClick={() => {
                clearError()
                void regenerate()
              }}
              className="flex items-center gap-1.5 font-bold underline"
            >
              <RotateCcwIcon className="size-3.5" />
              {t("retry")}
            </button>
          </div>
        ) : null}
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-1.5 border-t border-border px-3 pt-3 pb-2">
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            maxLength={2000}
            placeholder={t("placeholder")}
            aria-label={t("placeholder")}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault()
                send(input)
              }
            }}
            className="max-h-32 min-h-10 flex-1 resize-none rounded-xl border-[1.5px] border-(--radar-field-border) bg-transparent px-3 py-2 text-sm outline-none field-sizing-content focus-visible:border-(--radar-blue) focus-visible:ring-4 focus-visible:ring-(--radar-blue)/15"
          />
          {isBusy ? (
            <button
              type="button"
              aria-label={t("stop")}
              onClick={() => stop()}
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground outline-none hover:bg-muted/70 focus-visible:ring-4 focus-visible:ring-(--radar-blue)/20"
            >
              <SquareIcon className="size-4" />
            </button>
          ) : (
            <button
              type="submit"
              aria-label={t("send")}
              disabled={!input.trim()}
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-(--radar-red) text-white outline-none hover:bg-(--radar-red-hover) focus-visible:ring-4 focus-visible:ring-(--radar-red)/30 disabled:opacity-40"
            >
              <SendHorizontalIcon className="size-4 rtl:-scale-x-100" />
            </button>
          )}
        </div>
        <p className="text-center text-[11px] text-muted-foreground">{t("disclaimer")}</p>
      </form>
    </section>
  )
}

function ChatMessage({ message }: { message: UIMessage }) {
  const t = useTranslations("assistant")

  if (message.role === "user") {
    const text = message.parts.map((part) => (part.type === "text" ? part.text : "")).join("")

    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] rounded-2xl rounded-ee-md bg-(--radar-blue) px-3.5 py-2 text-sm whitespace-pre-wrap text-white">
          {text}
        </p>
      </div>
    )
  }

  return (
    <AssistantBubble>
      {message.parts.map((part, index) => {
        if (part.type === "text") {
          return <Markdown key={index} text={part.text} />
        }

        if (isToolUIPart(part)) {
          const name = getToolName(part)
          const isDone = part.state === "output-available" || part.state === "output-error"
          const label = isKnownTool(name) ? t(`tools.${name}`) : name

          return (
            <p key={index} className="flex items-center gap-1.5 text-xs text-muted-foreground">
              {isDone ? (
                <CheckIcon className="size-3.5 text-(--radar-viz-green)" />
              ) : (
                <LoaderCircleIcon className="size-3.5 animate-spin" />
              )}
              {label}
            </p>
          )
        }

        return null
      })}
    </AssistantBubble>
  )
}

function AssistantBubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex max-w-full flex-col gap-2 rounded-2xl rounded-es-md bg-muted/60 px-3.5 py-2.5 text-sm text-foreground">
      {children}
    </div>
  )
}

function Markdown({ text }: { text: string }) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-2 leading-relaxed break-words",
        "[&_h1]:text-base [&_h1]:font-extrabold [&_h2]:text-[15px] [&_h2]:font-extrabold [&_h3]:font-bold [&_h1,&_h2,&_h3]:text-(--radar-heading)",
        "[&_ul]:list-disc [&_ol]:list-decimal [&_ul,&_ol]:flex [&_ul,&_ol]:flex-col [&_ul,&_ol]:gap-1 [&_ul,&_ol]:ps-5",
        "[&_strong]:font-bold [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:text-[12px]",
        "[&_table]:w-full [&_table]:border-collapse [&_table]:text-[12px] [&_th]:border-b [&_th]:border-border [&_th]:px-1.5 [&_th]:py-1 [&_th]:text-start [&_td]:border-b [&_td]:border-border/60 [&_td]:px-1.5 [&_td]:py-1",
        "[&_a]:font-semibold [&_a]:text-(--radar-blue) [&_a]:underline"
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  )
}

/** The backend answers a refused chat with `{ message }` JSON; the transport puts that body in the error text. */
function errorText(error: Error): string | null {
  try {
    const parsed = JSON.parse(error.message) as { message?: unknown }

    return typeof parsed.message === "string" && parsed.message ? parsed.message : null
  } catch {
    return null
  }
}
