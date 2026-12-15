"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { GlobeIcon } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { setLocale } from "@/i18n/actions"
import { localeLabels, locales } from "@/i18n/config"

export function LanguageSwitcher() {
  const t = useTranslations("toolbar")
  const locale = useLocale()
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleChange(value: string | null) {
    if (!value || value === locale) return

    startTransition(async () => {
      await setLocale(value)
      router.refresh()
    })
  }

  return (
    <Select
      value={locale}
      onValueChange={handleChange}
      items={locales.map((value) => ({ value, label: localeLabels[value] }))}
      disabled={isPending}
    >
      <SelectTrigger
        size="default"
        aria-label={t("language")}
        className="bg-background dark:bg-background"
      >
        <GlobeIcon />
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="end">
        {locales.map((value) => (
          <SelectItem key={value} value={value}>
            {localeLabels[value]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
