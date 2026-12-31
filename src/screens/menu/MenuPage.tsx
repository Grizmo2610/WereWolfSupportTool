import { useEffect, useEffectEvent, useRef, type ReactNode } from 'react'

import { Button } from '../../components/Button.tsx'
import { Page } from '../../components/Page.tsx'
import { VillageScene } from '../../components/VillageScene.tsx'
import { uiText } from '../../content/ui.ts'
import { useBackButton } from '../../platform/backButton.ts'
import { useGameStore } from '../../store/gameStore.ts'
import { SettingsButton } from './SettingsButton.tsx'
import { useMenuHistory } from './useMenuHistory.ts'
import './MenuPage.css'

interface MenuPageProps {
  title: string
  children: ReactNode
  wide?: boolean
  closeDetail?: () => void
}

const openHome = () => useGameStore.getState().open('home')

export function MenuPage({ title, children, wide, closeDetail }: MenuPageProps) {
  const back = useMenuHistory(openHome, closeDetail)
  const heading = useRef<HTMLHeadingElement>(null)
  useBackButton(openHome)

  const onEscape = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('dialog[open]')) back()
  })

  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
    function onKeyDown(event: KeyboardEvent) {
      onEscape(event)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <Page backdrop={<VillageScene />}>
      <div className={wide ? 'mx-auto max-w-5xl' : 'mx-auto max-w-2xl'}>
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h1 ref={heading} tabIndex={-1} className="font-display text-3xl font-extrabold outline-none">{title}</h1>
          <div className="flex gap-2">
            <Button tone="secondary" onClick={back}>{uiText.common.back}</Button>
            {title !== uiText.menu.settings && <SettingsButton />}
          </div>
        </header>
        {children}
      </div>
    </Page>
  )
}
