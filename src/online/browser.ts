import type { OpenSocket } from './droppableSocket.ts'

const DEVELOPMENT_SERVER = 'http://localhost:8787'

// null when this build was made without a room server
export function getRoomServer(): string | null {
  const address: unknown = import.meta.env.VITE_ROOM_SERVER
  if (typeof address === 'string' && address !== '') return address.replace(/\/+$/, '')
  return import.meta.env.DEV ? DEVELOPMENT_SERVER : null
}

export const openBrowserSocket: OpenSocket = (url) =>
  new Promise((resolve, reject) => {
    const socket = new WebSocket(url)
    socket.addEventListener('open', () => resolve(socket))
    socket.addEventListener('close', reject)
  })

export function watchWake(onWake: () => void): () => void {
  const handleVisibility = () => {
    if (document.visibilityState === 'visible') onWake()
  }
  document.addEventListener('visibilitychange', handleVisibility)
  window.addEventListener('pageshow', onWake)
  window.addEventListener('online', onWake)
  return () => {
    document.removeEventListener('visibilitychange', handleVisibility)
    window.removeEventListener('pageshow', onWake)
    window.removeEventListener('online', onWake)
  }
}
