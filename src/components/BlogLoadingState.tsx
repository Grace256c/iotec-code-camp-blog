import { useEffect, useState } from 'react'
import { useConvexConnectionState } from 'convex/react'
import { Loader2 } from 'lucide-react'

/** A one-shot status timer, not a retry loop; the existing query remains reactive. */
export function BlogLoadingState() {
  const [delayed, setDelayed] = useState(false)
  const connection = useConvexConnectionState()
  useEffect(() => {
    const timer = window.setTimeout(() => setDelayed(true), 15_000)
    return () => window.clearTimeout(timer)
  }, [])
  return (
    <div role="status" className="mt-12 flex items-start justify-center gap-2 py-12 text-sm leading-7 text-muted-foreground">
      {!delayed && <Loader2 aria-hidden="true" className="mt-1 size-4 shrink-0 animate-spin text-primary motion-reduce:animate-none" />}
      <span>{!delayed ? 'Loading published articles…' : connection.isWebSocketConnected
        ? 'The blog service is connected but is taking longer than expected to respond. The list will update when available.'
        : 'We couldn’t connect to the blog service. Check your connection. The list will update if the connection recovers.'}</span>
    </div>
  )
}
