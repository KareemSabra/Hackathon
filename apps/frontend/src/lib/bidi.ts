/** Keeps an LTR snippet (email, domain) intact inside right-to-left text. */
export function ltr(text: string) {
  return `\u2066${text}\u2069`
}
