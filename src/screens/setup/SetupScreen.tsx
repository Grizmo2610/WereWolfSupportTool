import { useState } from 'react'

import { Button } from '../../components/Button.tsx'
import { Page } from '../../components/Page.tsx'
import { format } from '../../content/format.ts'
import { uiText } from '../../content/ui.ts'
import { listDuplicateNames } from '../../core/setup.ts'
import { useBackButton } from '../../platform/backButton.ts'
import { useGameStore } from '../../store/gameStore.ts'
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
      {problems.length > 0 && (
        <ul role="status" className="mb-3 text-sm text-warning">
          {problems.map((problem) => <li key={problem}>{format(problemTexts[problem], { names: duplicates })}</li>)}
        </ul>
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
    <Page footer={footer}>
      <div className="mx-auto max-w-3xl">
        <header className="mb-6 flex items-baseline justify-between gap-4">
          <h1 className="font-display text-3xl font-extrabold">{setup.title}</h1>
          <p className="shrink-0 text-sm text-text-2">{format(setup.step, { step: index + 1, total: STEPS.length })}</p>
        </header>
        <div key={index} className="soft-in"><Step draft={draft} /></div>
      </div>
    </Page>
  )
}
