import type { ReactNode } from "react"

/** Tag renderers for `t.rich`; the content (an email) always reads left to right. */
export const richText = {
  strong: (chunks: ReactNode) => (
    <strong className="font-medium text-foreground">
      <bdi dir="ltr">{chunks}</bdi>
    </strong>
  ),
}
