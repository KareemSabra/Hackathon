"use client"

import { installNavigationHistory } from "@/lib/navigation-history"

// Installed while the module loads, before the router pushes its first entry.
installNavigationHistory()

/** Mount once in the root layout so in-app history entries are tracked (see `useGoBack`). */
export function NavigationTracker() {
  return null
}
