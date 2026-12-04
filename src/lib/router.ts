import { useEffect, useState } from 'react'

export type AppRoute =
  | { name: 'home' }
  | { name: 'analyze' }
  | { name: 'history' }
  | { name: 'report'; id: string }
  | { name: 'not-found' }

function parseHash(hash: string): AppRoute {
  const path = hash.replace(/^#/, '') || '/'
  if (path === '/' || path === '') return { name: 'home' }
  if (path === '/analyze') return { name: 'analyze' }
  if (path === '/history') return { name: 'history' }
  const reportMatch = path.match(/^\/report\/([\w-]+)$/)
  if (reportMatch) return { name: 'report', id: reportMatch[1] }
  return { name: 'not-found' }
}

export function useAppRoute(): AppRoute {
  const [route, setRoute] = useState<AppRoute>(() => parseHash(window.location.hash))

  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(window.location.hash))
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return route
}

export function navigate(path: string): void {
  const target = path.startsWith('/') ? path : `/${path}`
  if (window.location.hash === `#${target}`) return
  window.location.hash = target
}

export function hrefFor(path: string): string {
  return `#${path.startsWith('/') ? path : `/${path}`}`
}
