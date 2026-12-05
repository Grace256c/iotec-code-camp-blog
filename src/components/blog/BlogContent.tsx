import { useMemo } from 'react'
import { sanitizeRichTextHtml } from '@/lib/sanitizeRichText'

interface BlogContentProps {
  /** Only server-authorized HTML: locked readers must never receive a full paid body. */
  html: string
  isLocked: boolean
}

export function BlogContent({ html, isLocked }: BlogContentProps) {
  const sanitizedHtml = useMemo(() => sanitizeRichTextHtml(html), [html])
  return (
    <div className="relative mt-8">
      <div
        className={`rich-text-content ${isLocked ? 'mask-[linear-gradient(to_bottom,black_62%,transparent_100%)] pb-8 select-none' : ''}`}
        dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
      />
    </div>
  )
}
