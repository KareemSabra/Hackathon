import { LanguageSwitcher } from "@/components/language-switcher"
import { ThemeToggle } from "@/components/theme-toggle"

/** Language and theme switchers, pinned to the top corner of every page. */
export function AppToolbar() {
  return (
    <div className="fixed end-3 top-3 z-50 flex items-center gap-2">
      <LanguageSwitcher />
      <ThemeToggle />
    </div>
  )
}
