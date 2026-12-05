import { Component, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'

/** Query failures must show a useful recovery screen, not provider diagnostics. */
export class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (this.state.failed) return (
      <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-5 p-6">
        <h1 className="font-serif text-3xl">The blog is temporarily unavailable</h1>
        <p className="text-sm leading-7 text-muted-foreground">We couldn’t load the publication. Please try again shortly.</p>
        <Button className="self-start" onClick={() => window.location.reload()}>Try again</Button>
      </main>
    )
    return this.props.children
  }
}
