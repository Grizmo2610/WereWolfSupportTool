const ROOMS_HASH = '#/phong'

export function getRoomRoute() {
  const hash = window.location.hash
  return hash.startsWith(ROOMS_HASH + '/') ? hash.slice(ROOMS_HASH.length + 1) : null
}

export function goToRoom(code: string) {
  window.history.pushState({ onlineFrom: 'rooms' }, '', ROOMS_HASH + '/' + code)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

export function goBackFromOnline(hasRoom: boolean) {
  const from = window.history.state?.onlineFrom
  if (from === 'rooms' || (!hasRoom && from === 'home')) {
    window.history.back()
    return
  }
  replaceRoute(hasRoom ? ROOMS_HASH : window.location.pathname + window.location.search, from)
}

export function inviteUrl(code: string) {
  const url = new URL(window.location.href)
  url.hash = ROOMS_HASH + '/' + code
  return url.href
}

function replaceRoute(url: string, from: unknown) {
  window.history.replaceState({ onlineFrom: from }, '', url)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

export function focusSection(id: string) {
  const heading = document.getElementById(id)
  heading?.focus({ preventScroll: true })
  heading?.scrollIntoView({ block: 'start' })
}
