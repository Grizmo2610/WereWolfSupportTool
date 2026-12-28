import { openDB, type DBSchema, type IDBPDatabase } from 'idb'

import { SCHEMA_VERSION } from '../core/game.ts'
import type { Game } from '../core/types.ts'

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
  }).catch((error: unknown) => {
    database = undefined
    throw error
  })
  return database
}

export async function saveGame(game: Game): Promise<void> {
  await (await getDatabase()).put('games', game)
}

export async function listGames(): Promise<Game[]> {
  const games = await (await getDatabase()).getAllFromIndex('games', 'createdAt')
  return games.filter((game) => game.schemaVersion === SCHEMA_VERSION).reverse()
}

export async function deleteGame(id: string): Promise<void> {
  await (await getDatabase()).delete('games', id)
}
