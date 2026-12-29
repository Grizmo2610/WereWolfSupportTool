import { useEffect, useEffectEvent } from 'react'

import { platform } from '#platform'

interface BackHandler {
  run: () => void
  // runs even while a dialog is open
  aboveDialogs: boolean
}

const handlers: BackHandler[] = []

export function useBackButton(onBack: () => void, { aboveDialogs = false, enabled = true } = {}) {
  const run = useEffectEvent(onBack)

  useEffect(() => {
    if (!enabled) return
    const handler: BackHandler = { run: () => run(), aboveDialogs }
    handlers.push(handler)
    return () => void handlers.splice(handlers.indexOf(handler), 1)
  }, [aboveDialogs, enabled])
}

function goBack(): boolean {
  const handler = handlers.at(-1)
  const dialog = [...document.querySelectorAll('dialog[open]')].at(-1)
  if (dialog && !handler?.aboveDialogs) {
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
    return true
  }
  handler?.run()
  return handler !== undefined
}

platform.listenForBack(goBack)
