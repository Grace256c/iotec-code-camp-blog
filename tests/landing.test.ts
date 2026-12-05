// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LandingPage } from '../src/pages/LandingPage'
import { PublicLayout } from '../src/layouts/PublicLayout'
import { RouterProvider } from '../src/navigation/RouterContext'
import { AppErrorBoundary } from '../src/components/AppErrorBoundary'
import { BackendConfigurationContext } from '../src/lib/backendConfiguration'
import { createBackendClient, type BackendConfiguration } from '../src/lib/convexClient'

const query = vi.hoisted(() => ({ error: null as Error | null, result: undefined as unknown, connected: false }))
const readQuery = vi.hoisted(() => vi.fn())
vi.mock('../src/lib/useCachedQuery', () => ({ useCachedQuery: () => {
  readQuery()
  if (query.error) throw query.error
  return query.result
} }))
vi.mock('convex/react', async importOriginal => ({
  ...await importOriginal<typeof import('convex/react')>(),
  useConvexConnectionState: () => ({ isWebSocketConnected: query.connected }),
}))

let root: Root
let container: HTMLDivElement
function render(configuration: BackendConfiguration = 'ready') {
  act(() => root.render(createElement(BackendConfigurationContext.Provider, { value: configuration },
    createElement(AppErrorBoundary, null, createElement(RouterProvider, null,
      createElement(PublicLayout, null, createElement(LandingPage)))))))
}
beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  query.error = null; query.result = undefined; query.connected = false
  readQuery.mockClear()
  vi.spyOn(console, 'error').mockImplementation(() => {}) // Expected React caught-error diagnostics.
  window.history.replaceState({}, '', '/')
  container = document.createElement('div'); document.body.append(container)
  root = createRoot(container)
})
afterEach(() => {
  act(() => root.unmount()); container.remove()
  vi.useRealTimers(); vi.restoreAllMocks()
})

describe('localized blog failure recovery', () => {
  it('keeps Grace’s hero and public layout mounted when the deployed query is missing', () => {
    query.error = new Error("[Request ID: offline-test] Could not find public function for 'blogs:listPublished'.")
    render()
    expect(container.textContent).toContain('Grace Nakiyemba')
    expect(container.textContent).toContain('Turning curiosity into innovation, and ideas into impact.')
    expect(container.querySelector('header')).not.toBeNull()
    expect(container.querySelector('footer')).not.toBeNull()
    expect(container.textContent).toContain('Unable to load recent blogs')
    expect(container.textContent).toContain('has not been updated')
    expect(container.textContent).not.toContain('The blog is temporarily unavailable')
    expect(container.textContent).not.toContain('offline-test')
  })
  it('retries only the failed section on demand and preserves the existing portrait element', () => {
    query.error = new Error('Backend unavailable')
    render()
    const portrait = container.querySelector('img[alt="Portrait of Grace Nakiyemba"]')
    const attempts = readQuery.mock.calls.length
    expect(container.textContent).not.toContain('Backend unavailable')
    query.error = null; query.result = []
    const retry = [...container.querySelectorAll('button')].find(button => button.textContent === 'Try again')!
    act(() => retry.click())
    expect(readQuery.mock.calls.length).toBeGreaterThan(attempts)
    expect(container.textContent).toContain('No published blogs in this category yet.')
    expect(container.querySelector('img[alt="Portrait of Grace Nakiyemba"]')).toBe(portrait)
  })
  it.each(['missing', 'invalid'] as const)('handles %s configuration without attempting a query', configuration => {
    render(configuration)
    expect(container.textContent).toContain('Grace Nakiyemba')
    expect(container.textContent).toContain(configuration === 'missing' ? 'not configured' : 'configuration is invalid')
    expect(readQuery).not.toHaveBeenCalled()
  })
  it('shows live results and preserves ID-aware navigation when the query succeeds', () => {
    query.result = [{ _id: 'test-blog-id', title: 'A real query result', excerpt: 'Published excerpt', category: 'Technology',
      date: 'Dec 05, 2026', readTime: '5 min read', isPaid: false, priceLabel: 'Free', imageUrl: '/cover.jpg', imageAlt: 'Cover' }]
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    render()
    expect(container.textContent).toContain('A real query result')
    const read = container.querySelector<HTMLButtonElement>('button[aria-label="Read A real query result"]')!
    act(() => read.click())
    expect(window.location.pathname).toBe('/blog')
    expect(new URLSearchParams(window.location.search).get('id')).toBe('test-blog-id')
  })
  it('replaces prolonged disconnected loading with an honest status, without adding retry loops', () => {
    vi.useFakeTimers(); render()
    expect(container.textContent).toContain('Loading published articles')
    const attempts = readQuery.mock.calls.length
    act(() => vi.advanceTimersByTime(15_000))
    expect(container.textContent).toContain('couldn’t connect to the blog service')
    act(() => vi.advanceTimersByTime(120_000))
    expect(readQuery.mock.calls.length).toBe(attempts)
    expect(container.textContent).toContain('Grace Nakiyemba')
  })
  it('distinguishes a slow connected service from disconnection', () => {
    vi.useFakeTimers(); query.connected = true; render()
    act(() => vi.advanceTimersByTime(15_000))
    expect(container.textContent).toContain('connected but is taking longer')
  })
  it('anchors the unchanged portrait to its aspect-ratio card without a flex percentage-height dependency', () => {
    query.result = []; render()
    const image = container.querySelector<HTMLImageElement>('img[alt="Portrait of Grace Nakiyemba"]')!
    expect(image.getAttribute('src')).toContain('grace-portrait.jpg')
    expect(image.className).toContain('absolute inset-0 h-full w-full object-cover')
    expect(image.parentElement?.className).toContain('relative aspect-4/5')
    expect(image.getAttribute('width')).toBe('4000')
    expect(image.getAttribute('height')).toBe('5433')
  })
})

describe('backend configuration initialization', () => {
  it.each([undefined, '', '  '])('accepts missing configuration without crashing the shell: %s', value => {
    expect(createBackendClient(value)).toEqual({ configuration: 'missing', client: null })
  })
  it.each(['not-a-url', 'file:///private', 'https://user:secret@example.test'])('rejects malformed or credential-bearing configuration safely: %s', value => {
    expect(createBackendClient(value)).toEqual({ configuration: 'invalid', client: null })
  })
  it('preserves normal Convex client construction for valid environments', async () => {
    const backend = createBackendClient('https://example-test.convex.cloud')
    expect(backend.configuration).toBe('ready')
    expect(backend.client).not.toBeNull()
    await backend.client?.close()
  })
})
