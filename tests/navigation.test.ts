// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, createElement, useEffect } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { RouterProvider } from '../src/navigation/RouterContext'
import { useLocation, useNavigate } from '../src/navigation/router-context'
import { PATHS } from '../src/navigation/paths'

let root: Root
let container: HTMLDivElement
let navigate: ReturnType<typeof useNavigate>
function Probe() {
  const currentNavigate = useNavigate()
  useEffect(() => { navigate = currentNavigate }, [currentNavigate])
  const location = useLocation()
  return createElement('output', null, `${location.pathname}${location.search}`)
}
beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  window.history.replaceState({}, '', '/')
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  container = document.createElement('div'); document.body.append(container)
  root = createRoot(container)
})
afterEach(() => { act(() => root.unmount()); container.remove(); vi.restoreAllMocks() })
it('normalizes either query-string convention while keeping /blog as the matched pathname', () => {
  act(() => root.render(createElement(RouterProvider, null, createElement(Probe))))
  act(() => navigate(PATHS.BLOG_DETAILS, { search: 'id=quiet-computing-cognitive-silence' }))
  expect(window.location.pathname).toBe('/blog')
  expect(new URLSearchParams(window.location.search).get('id')).toBe('quiet-computing-cognitive-silence')
  act(() => navigate(PATHS.BLOG_DETAILS, { search: '?id=another-blog' }))
  expect(container.textContent).toBe('/blog?id=another-blog')
  act(() => navigate(PATHS.LANDING))
  expect(window.location.search).toBe('')
})
it('reads direct query URLs and popstate events without silently changing the identifier', () => {
  window.history.replaceState({}, '', '/blog?id=unknown-blog')
  act(() => root.render(createElement(RouterProvider, null, createElement(Probe))))
  expect(container.textContent).toBe('/blog?id=unknown-blog')
  window.history.replaceState({}, '', '/blog?id=')
  act(() => window.dispatchEvent(new PopStateEvent('popstate')))
  expect(container.textContent).toBe('/blog?id=')
})
