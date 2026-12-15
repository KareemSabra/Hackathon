import type { AuthSession } from "../types"

const SESSION_KEY = "portal_session"
const SESSION_EVENT = "portal-session-change"

function notify() {
  window.dispatchEvent(new Event(SESSION_EVENT))
}

export function saveSession(session: AuthSession) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  notify()
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
  notify()
}

export function parseSession(raw: string | null): AuthSession | null {
  try {
    return raw ? (JSON.parse(raw) as AuthSession) : null
  } catch {
    return null
  }
}

// External store helpers (used with useSyncExternalStore)
export function subscribeToSession(callback: () => void) {
  window.addEventListener("storage", callback)
  window.addEventListener(SESSION_EVENT, callback)

  return () => {
    window.removeEventListener("storage", callback)
    window.removeEventListener(SESSION_EVENT, callback)
  }
}

export function getRawSession() {
  return localStorage.getItem(SESSION_KEY)
}

/** The bearer token of the stored session, read at call time (for requests made outside React, like streams). */
export function getStoredAccessToken(): string | null {
  return parseSession(getRawSession())?.token.access_token ?? null
}
