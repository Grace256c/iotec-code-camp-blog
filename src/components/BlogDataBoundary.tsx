import { Component, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { useBackendConfiguration } from '@/lib/backendConfiguration'

type Props = { children: ReactNode; title?: string }
type State = { error: Error | null }

class QueryBoundary extends Component<Props, State> {
  state: State = { error: null }
  static getDerivedStateFromError(error: unknown): State {
    return { error: error instanceof Error ? error : new Error('Unknown blog query failure') }
  }

  render() {
    if (!this.state.error) return this.props.children
    // Keep the original error for React/Convex diagnostics; never substitute mock results.
    const missingFunction = this.state.error.message.includes('Could not find public function')
    return (
      <section className="border-t border-border py-12 sm:py-16" aria-label={this.props.title ?? 'Blog content'}>
        <h2 className="font-serif text-2xl text-foreground">Unable to load {(this.props.title ?? 'blog content').toLowerCase()}</h2>
        <p role="alert" className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
          {missingFunction
            ? 'The blog service has not been updated for this version of the site. Please try again after it has been updated.'
            : 'We couldn’t load the blog content. The service may be unavailable. Please try again shortly.'}
        </p>
        <Button variant="outline" className="mt-5" onClick={() => this.setState({ error: null })}>Try again</Button>
      </section>
    )
  }
}

/** Catch data failures at the content boundary, leaving the hero, navigation and footer mounted. */
export function BlogDataBoundary({ children, title }: Props) {
  const configuration = useBackendConfiguration()
  if (configuration !== 'ready') return (
    <section className="border-t border-border py-12 sm:py-16" aria-label={title ?? 'Blog content'}>
      <h2 className="font-serif text-2xl text-foreground">Unable to load {(title ?? 'blog content').toLowerCase()}</h2>
      <p role="status" className="mt-3 text-sm leading-7 text-muted-foreground">
        {configuration === 'missing'
          ? 'The blog service is not configured for this environment.'
          : 'The blog service configuration is invalid.'}
      </p>
      {import.meta.env.DEV && <p className="mt-2 text-sm leading-7 text-muted-foreground">
        Check VITE_CONVEX_URL in .env.local and restart Vite. No demo articles are being substituted.
      </p>}
    </section>
  )
  return <QueryBoundary title={title}>{children}</QueryBoundary>
}
