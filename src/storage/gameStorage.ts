import { openDB, type DBSchema, type IDBPDatabase } from 'idb'

import { SCHEMA_VERSION } from '../core/game.ts'
import type { Game } from '../core/types.ts'
import { platform } from '#platform'

const DATABASE_NAME = 'werewolf-host'
const DATABASE_VERSION = 1

interface GameDatabase extends DBSchema {
  games: { key: string; value: Game; indexes: { createdAt: string } }
}

let database: Promise<IDBPDatabase<GameDatabase>> | undefined

function getDatabase() {
  database ??= openDB<GameDatabase>(DATABASE_NAME, DATABASE_VERSION, {
    upgrade(db) {
      db.createObjectStore('games', { keyPath: 'id' }).createIndex('createdAt', 'createdAt')
    },
  }).then(async (db) => {
    await restoreBackups(db).catch(() => undefined)
    return db
  }).catch((error: unknown) => {
    database = undefined
    throw error
  })
  return database
}

// brings back games that the system cleared from the browser storage
async function restoreBackups(db: IDBPDatabase<GameDatabase>) {
  const backups = await platform.readBackups()
  if (backups.length === 0) return
  const transaction = db.transaction('games', 'readwrite')
  for (const backup of backups) {
    const stored = await transaction.store.get(backup.id)
    if (!stored || (stored.revision ?? 0) < (backup.revision ?? 0)) await transaction.store.put(backup)
  }
  await transaction.done
}

export class StaleGameError extends Error {}

// a stored game that differs from what this tab last saw was changed or deleted in another tab
export async function saveGames(games: readonly Game[], storedRevisions: ReadonlyMap<string, number>): Promise<void> {
  const transaction = (await getDatabase()).transaction('games', 'readwrite')
  const saved = await Promise.all(games.map((game) => transaction.store.get(game.id)))
  const isStale = games.some((game, index) => {
    const stored = saved[index]
    return (stored && (stored.revision ?? 0)) !== storedRevisions.get(game.id)
  })
  if (isStale) {
    transaction.abort()
    await transaction.done.catch(() => undefined)
    throw new StaleGameError('Another tab has saved a newer version of this game')
  }
  await Promise.all([...games.map((game) => transaction.store.put(game)), transaction.done])
  // the game itself is saved at this point, so a failed copy is not a failed save
  await Promise.allSettled(games.map((game) => platform.writeBackup(game)))
}

export async function readRevision(id: string): Promise<number | undefined> {
  const game = await (await getDatabase()).get('games', id)
  return game && (game.revision ?? 0)
}

export async function hasActiveGame(): Promise<boolean> {
  return (await listGames()).some(({ status }) => status === 'active')
}

export async function listGames(): Promise<Game[]> {
  const games = await (await getDatabase()).getAllFromIndex('games', 'createdAt')
  // games saved before revisions existed count as the oldest version
  return games.filter((game) => game.schemaVersion === SCHEMA_VERSION).map((game) => ({ ...game, revision: game.revision ?? 0 })).reverse()
}

export async function deleteGame(id: string): Promise<void> {
  const db = await getDatabase()
  // the copy goes first, otherwise it could bring the deleted game back
  await platform.deleteBackup(id)
  await db.delete('games', id)
}
