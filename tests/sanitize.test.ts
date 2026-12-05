// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { sanitizeRichTextHtml } from '../src/lib/sanitizeRichText'

describe('rich text rendering', () => {
  it('removes scripts, event handlers and unsafe links', () => {
    const html = sanitizeRichTextHtml('<p onclick="alert(1)">Safe</p><script>alert(1)</script><img src=x onerror=alert(1)><a href="javascript:alert(1)">Bad link</a>')
    const root = document.createElement('div'); root.innerHTML = html
    expect(root.textContent).toBe('SafeBad link')
    expect(root.querySelector('script,img,[onclick],[onerror],[href]')).toBeNull()
  })
  it('preserves article structure, safe color and accessible code blocks', () => {
    const html = sanitizeRichTextHtml('<h2>Section</h2><p class="drop-cap" style="color: #090cc4">Text <strong>bold</strong></p><pre><code>hello</code></pre>')
    const root = document.createElement('div'); root.innerHTML = html
    expect(root.querySelector('h2')?.textContent).toBe('Section')
    expect(root.querySelector('.drop-cap strong')?.textContent).toBe('bold')
    expect(root.querySelector('pre')?.getAttribute('tabindex')).toBe('0')
    expect(root.querySelector('p')?.style.color).toBe('rgb(9, 12, 196)')
  })
  it('strips positioning and arbitrary utility classes and protects new-tab links', () => {
    const html = sanitizeRichTextHtml('<p class="fixed inset-0" style="position:fixed;background-image:url(https://example.test/track);color:blue">Body</p><a href="https://example.test" target="_blank">Source</a>')
    const root = document.createElement('div'); root.innerHTML = html
    expect(root.querySelector('p')?.hasAttribute('class')).toBe(false)
    expect(root.querySelector('p')?.style.position).toBe('')
    expect(root.querySelector('p')?.style.backgroundImage).toBe('')
    expect(root.querySelector('a')?.getAttribute('rel')).toBe('noopener noreferrer')
  })
})
