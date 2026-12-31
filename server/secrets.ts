import { createHash, createHmac, pbkdf2Sync, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'

import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from '../src/online/protocol.ts'

// kept low for the CPU limit of the free plan; the cost is stored with each hash, so it can be raised later
const PBKDF2_ITERATIONS = 10_000
const HASH_BYTES = 32
const SALT_BYTES = 16

export function hashPassword(password: string): string {
  const salt = randomBytes(SALT_BYTES)
  return [PBKDF2_ITERATIONS, salt.toString('hex'), derive(password, salt, PBKDF2_ITERATIONS).toString('hex')].join(':')
}

export function isRightPassword(password: string, stored: string): boolean {
  const [iterations = '', salt = '', hash = ''] = stored.split(':')
  const expected = Buffer.from(hash, 'hex')
  return timingSafeEqual(derive(password, Buffer.from(salt, 'hex'), Number(iterations)), expected)
}

// the key is 256 random bits, so a plain hash is enough
export function hashSeatKey(seatKey: string): string {
  return createHash('sha256').update(seatKey).digest('hex')
}

export function fingerprintView(view: string): string {
  return createHash('sha256').update(view).digest('hex')
}

export function hashAddress(address: string, roomSecret: string): string {
  return createHmac('sha256', roomSecret).update(address).digest('hex').slice(0, 32)
}

export function createId(): string {
  return randomBytes(12).toString('hex')
}

export function createSecret(): string {
  return randomBytes(HASH_BYTES).toString('hex')
}

export function createResetCode(): string {
  return randomInt(1_000_000).toString().padStart(6, '0')
}

export function createRoomCode(): string {
  const limit = 256 - (256 % ROOM_CODE_ALPHABET.length)
  let code = ''
  while (code.length < ROOM_CODE_LENGTH) {
    const byte = randomBytes(1).readUInt8()
    // skipping the uneven tail keeps every character equally likely
    if (byte < limit) code += ROOM_CODE_ALPHABET[byte % ROOM_CODE_ALPHABET.length]
  }
  return code
}

function derive(password: string, salt: Buffer, iterations: number): Buffer {
  return pbkdf2Sync(password.normalize('NFC'), salt, iterations, HASH_BYTES, 'sha256')
}
