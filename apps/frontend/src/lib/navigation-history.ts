/**
 * Tags every history entry created inside the app with its position, so a "Back"
 * button can tell whether the previous entry is an app page (go back to it) or
 * not (the user landed here directly: new tab, shared link).
 */
const INDEX_KEY = "__portalIndex"

type IndexedState = { [INDEX_KEY]?: number } | null

function currentIndex(): number {
  return (window.history.state as IndexedState)?.[INDEX_KEY] ?? 0
}

let installed = false

/** Wraps pushState / replaceState once; safe to call more than once. */
export function installNavigationHistory() {
  if (installed || typeof window === "undefined") return
  installed = true

  const { pushState, replaceState } = window.history

  window.history.pushState = function (state, unused, url) {
    const index = currentIndex() + 1

    return pushState.call(this, { ...state, [INDEX_KEY]: index }, unused, url)
  }

  window.history.replaceState = function (state, unused, url) {
    const index = currentIndex()

    return replaceState.call(this, { ...state, [INDEX_KEY]: index }, unused, url)
  }
}

/** True when the previous history entry is a page of this app. */
export function canGoBackInApp() {
  return typeof window !== "undefined" && currentIndex() > 0
}
