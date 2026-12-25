import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const BASE_URL = 'https://bm-shah-ziliya.pages.dev'

export interface PageMetaProps {
  title: string
  description: string
  noindex?: boolean
  canonicalPath?: string
}

function upsertMetaTag(
  attributeName: 'name' | 'property',
  attributeValue: string,
  content: string
): void {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attributeName}="${attributeValue}"]`
  )
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attributeName, attributeValue)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

function upsertCanonicalLink(href: string): void {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', 'canonical')
    document.head.appendChild(element)
  }
  element.setAttribute('href', href)
}

/**
 * Updates per-route document title, meta description, robots directives,
 * canonical URL, Open Graph, and Twitter tags without external dependencies.
 */
export function PageMeta({ title, description, noindex = false, canonicalPath }: PageMetaProps) {
  const { pathname } = useLocation()
  const resolvedPath = canonicalPath ?? pathname
  const normalizedPath = resolvedPath.startsWith('/') ? resolvedPath : `/${resolvedPath}`
  const canonicalUrl = `${BASE_URL}${normalizedPath}`
  const robotsContent = noindex ? 'noindex, nofollow' : 'index, follow'

  useEffect(() => {
    document.title = title

    upsertMetaTag('name', 'description', description)
    upsertMetaTag('name', 'robots', robotsContent)
    upsertCanonicalLink(canonicalUrl)

    upsertMetaTag('property', 'og:title', title)
    upsertMetaTag('property', 'og:description', description)
    upsertMetaTag('property', 'og:url', canonicalUrl)

    upsertMetaTag('name', 'twitter:title', title)
    upsertMetaTag('name', 'twitter:description', description)
  }, [title, description, robotsContent, canonicalUrl])

  return null
}
