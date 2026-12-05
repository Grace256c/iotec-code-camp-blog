import DOMPurify from 'dompurify'

/** Preserve editorial formatting while preventing script, layout, and link injection. */
export function sanitizeRichTextHtml(rawHtml: string): string {
  if (typeof window === 'undefined') return ''
  const safe = DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS: ['p', 'h2', 'h3', 'h4', 'strong', 'b', 'em', 'i', 'u', 's', 'span', 'mark',
      'blockquote', 'cite', 'pre', 'code', 'ul', 'ol', 'li', 'a', 'hr', 'br'],
    ALLOWED_ATTR: ['class', 'style', 'href', 'target', 'rel'],
    ALLOW_DATA_ATTR: false,
  })
  const doc = new DOMParser().parseFromString(safe, 'text/html')
  const allowedStyles = ['color', 'background-color', 'font-weight', 'text-align']
  for (const element of doc.body.querySelectorAll<HTMLElement>('*')) {
    if (element.hasAttribute('class')) {
      if (element.classList.contains('drop-cap')) element.className = 'drop-cap'
      else element.removeAttribute('class')
    }
    if (element.hasAttribute('style')) {
      const styles = allowedStyles.map(property => [property, element.style.getPropertyValue(property)])
      element.removeAttribute('style')
      for (const [property, value] of styles) if (value) element.style.setProperty(property, value)
    }
    if (element.tagName === 'A') {
      const href = element.getAttribute('href') ?? ''
      if (!/^(https?:|mailto:|#|\/[^/])/i.test(href)) element.removeAttribute('href')
      if (element.getAttribute('target') === '_blank') element.setAttribute('rel', 'noopener noreferrer')
      else element.removeAttribute('target')
    }
    if (element.tagName === 'PRE') element.setAttribute('tabindex', '0')
  }
  return doc.body.innerHTML
}
