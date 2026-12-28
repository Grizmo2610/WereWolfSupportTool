import type { Player } from '../core/types.ts'

const SALT_BYTES = 16

type Passcode = Pick<Player, 'passHash' | 'passSalt'>

export async function createPasscode(pass: string): Promise<Passcode> {
  const passSalt = toHex(crypto.getRandomValues(new Uint8Array(SALT_BYTES)))
  return { passSalt, passHash: await hashPass(pass, passSalt) }
}

export async function matchesPasscode(pass: string, { passHash, passSalt }: Passcode): Promise<boolean> {
  if (passHash === undefined || passSalt === undefined) return true
  return (await hashPass(pass, passSalt)) === passHash
}

async function hashPass(pass: string, salt: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${salt}:${pass.normalize('NFC')}`)
  return toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)))
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}
