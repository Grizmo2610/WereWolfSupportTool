import { useState } from 'react'

import {
  DEFAULT_CHOICE_OPTIONS, DEFAULT_RULE_OPTIONS, type ChoiceOptionId, type ChoiceOptions, type RuleOptionId,
} from '../../core/options.ts'
import type { RoleId } from '../../core/roles/roleIds.ts'
import { countRoles, fillWithVillagers, findNameProblems, findRoleProblems, MIN_PLAYERS } from '../../core/setup.ts'
import type { GameMode, GameSetup, RoleCounts } from '../../core/types.ts'

export interface DraftPlayer {
  id: string
  name: string
}

const DEFAULT_MINUTES = 5
const DEFAULT_ROLES: RoleCounts = { werewolf: 1, seer: 1 }

function createPlayer(): DraftPlayer {
  return { id: crypto.randomUUID(), name: '' }
}

export function useGameDraft() {
  const [mode, setMode] = useState<GameMode>('no-card')
  const [players, setPlayers] = useState(() => Array.from({ length: MIN_PLAYERS }, createPlayer))
  const [roleCounts, setRoleCounts] = useState(DEFAULT_ROLES)
  const [options, setOptions] = useState({ ...DEFAULT_RULE_OPTIONS, ...DEFAULT_CHOICE_OPTIONS })
  const [minutes, setMinutes] = useState(DEFAULT_MINUTES)
  const [playerPasswords, setPlayerPasswords] = useState(false)

  function changeRole(roleId: RoleId, step: 1 | -1) {
    setRoleCounts((counts) => ({ ...counts, [roleId]: Math.max((counts[roleId] ?? 0) + step, 0) }))
  }

  function buildSetup(): GameSetup {
    return {
      mode,
      seed: crypto.randomUUID(),
      players: players.map(({ id, name }, seat) => ({ id, name: name.trim(), seat })),
      roleCounts: fillWithVillagers(roleCounts, players.length),
      options: { ...options, scapegoat_min_voters: Math.min(options.scapegoat_min_voters, players.length) },
      discussionSeconds: minutes * 60,
      playerPasswords: mode === 'no-card' && playerPasswords,
    }
  }

  return {
    mode,
    setMode,
    players,
    roleCounts,
    options,
    minutes,
    playerPasswords,
    setPlayerPasswords,
    nameProblems: findNameProblems(players.map((player) => player.name)),
    roleProblems: findRoleProblems(mode, roleCounts, players.length),
    roleTotal: countRoles(roleCounts),
    addPlayer: () => setPlayers((current) => [...current, createPlayer()]),
    removePlayer: (id: string) => setPlayers((current) => current.filter((player) => player.id !== id)),
    renamePlayer: (id: string, name: string) =>
      setPlayers((current) => current.map((player) => (player.id === id ? { ...player, name } : player))),
    orderPlayers: setPlayers,
    changeRole,
    toggleOption: (id: RuleOptionId) => setOptions((current) => ({ ...current, [id]: !current[id] })),
    chooseOption: <Id extends ChoiceOptionId>(id: Id, value: ChoiceOptions[Id]) =>
      setOptions((current) => ({ ...current, [id]: value })),
    setMinutes,
    buildSetup,
  }
}

export type GameDraft = ReturnType<typeof useGameDraft>
