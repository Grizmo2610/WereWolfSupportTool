import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { Page } from '../../components/Page.tsx'
import { VillageScene } from '../../components/VillageScene.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { listDuplicateNames } from '../../core/setup.ts'
import { useBackButton } from '../../platform/backButton.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { SettingsButton } from '../menu/SettingsButton.tsx'
import { PlayersStep } from './PlayersStep.tsx'
import { RolesStep } from './RolesStep.tsx'
import { RulesStep } from './RulesStep.tsx'
import { SeatsStep } from './SeatsStep.tsx'
import { useGameDraft, type GameDraft } from './useGameDraft.ts'

const STEPS = [
  { Step: PlayersStep, getProblems: (draft: GameDraft) => draft.nameProblems },
  { Step: SeatsStep, getProblems: (draft: GameDraft) => draft.nameProblems },
  { Step: RolesStep, getProblems: (draft: GameDraft) => draft.roleProblems },
  { Step: RulesStep, getProblems: () => [] },
]

export function SetupScreen() {
  const { setup, common, problems: problemTexts } = uiText
  const start = useGameStore((store) => store.start)
  const open = useGameStore((store) => store.open)
  const draft = useGameDraft()
  const [index, setIndex] = useState(0)
  const { Step, getProblems } = STEPS[index] ?? STEPS[0]!
  const problems = getProblems(draft)
  const isRoleStep = Step === RolesStep
  const missingRoles = draft.players.length - draft.roleTotal
  const isLast = index === STEPS.length - 1
  const duplicates = listDuplicateNames(draft.players.map((player) => player.name)).join(', ')

  function goTo(next: number) {
    setIndex(next)
    window.scrollTo(0, 0)
  }

  function goBack() {
    if (index === 0) open('home')
    else goTo(index - 1)
  }

  useBackButton(goBack)

  const footer = (
    <div className="mx-auto max-w-3xl">
      {(isRoleStep || problems.length > 0) && (
        <div role="status" className={isRoleStep ? 'mb-3 rounded-xl border border-line bg-elevated px-3 py-2 text-sm' : 'mb-3 text-sm'}>
          {isRoleStep && (
            <p className="font-semibold tabular-nums">
              {format(setup.roles_total, { count: draft.roleTotal, total: draft.players.length })}
            </p>
          )}
          {isRoleStep && missingRoles > 0 && draft.mode === 'with-card' && (
            <p className="text-text-2">{format(setup.roles_filled, { count: missingRoles })}</p>
          )}
          {isRoleStep && (draft.roleCounts.ghost ?? 0) > 0 && (draft.roleCounts.spirit_caller ?? 0) > 0 && (
            <p className="text-warning">{setup.ghost_spirit_note}</p>
          )}
          {problems.length > 0 && (
            <ul className="text-warning">
              {problems.map((problem) => (
                <li key={problem}>{format(problemTexts[problem], { names: duplicates, count: missingRoles })}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Button tone="secondary" onClick={goBack}>{common.back}</Button>
        <Button disabled={problems.length > 0} onClick={() => (isLast ? start(draft.buildSetup()) : goTo(index + 1))}>
          {isLast ? setup.start : common.next}
        </Button>
      </div>
    </div>
  )

  return (
    <Page backdrop={<VillageScene />} footer={footer}>
      <div className="mx-auto max-w-3xl">
        <header className="mb-6 flex items-center gap-3">
          <h1 className="min-w-0 flex-1 font-display text-3xl font-extrabold">{setup.title}</h1>
          <p className="shrink-0 text-sm text-text-2">{format(setup.step, { step: index + 1, total: STEPS.length })}</p>
          <SettingsButton />
        </header>
        <div key={index} className="soft-in"><Step draft={draft} /></div>
      </div>
    </Page>
  )
}
