import { ConvexReactClient } from 'convex/react'

export type BackendConfiguration = 'ready' | 'missing' | 'invalid'
export type BackendClient = {
  configuration: BackendConfiguration
  client: ConvexReactClient | null
}

/** Invalid local configuration must not prevent the static publication shell from rendering. */
export function createBackendClient(value: unknown): BackendClient {
  if (typeof value !== 'string' || !value.trim()) return { configuration: 'missing', client: null }
  try {
    const url = new URL(value.trim())
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
      return { configuration: 'invalid', client: null }
    }
    return { configuration: 'ready', client: new ConvexReactClient(url.href.replace(/\/$/, '')) }
  } catch {
    return { configuration: 'invalid', client: null }
  }
}
