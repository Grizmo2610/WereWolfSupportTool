// crypto.randomUUID is missing on pages opened over plain http, such as a phone on the local network
export function createRandomHex(byteCount: number): string {
  const bytes = crypto.getRandomValues(new Uint8Array(byteCount))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function createSeatKey(): string {
  return createRandomHex(32)
}
