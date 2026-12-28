import { Button } from '../components/Button.tsx'
import { Page } from '../components/Page.tsx'
import { getRoleArt } from '../content/roleArt.ts'
import { uiText } from '../content/ui.ts'

export function HomeScreen() {
  const { app, home } = uiText

  return (
    <Page>
      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-md flex-col items-center justify-center gap-10 landscape:max-lg:max-w-3xl landscape:max-lg:flex-row">
        <header className="text-center">
          <img src={getRoleArt('werewolf')} alt="" className="mx-auto w-[min(11rem,38vh)]" />
          <h1 className="mt-4 font-display text-5xl font-extrabold">{app.title}</h1>
          <p className="mt-3 text-base text-balance text-text-2">{app.tagline}</p>
        </header>
        <nav className="flex w-full flex-col gap-3">
          <Button disabled>{home.new_game}</Button>
          <Button tone="secondary" disabled>{home.continue_game}</Button>
          <Button tone="secondary" disabled>{home.history}</Button>
          <p className="text-center text-sm text-text-2">{home.no_active_game}</p>
        </nav>
      </div>
    </Page>
  )
}
