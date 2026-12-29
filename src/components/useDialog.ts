import { usePresence } from 'motion/react'
import { useLayoutEffect, useRef } from 'react'

const LONGEST_EXIT_MS = 600

// opens the dialog as a modal; inside AnimatePresence it closes at once and leaves the page after its exit transition
export function useDialog() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [isPresent, safeToRemove] = usePresence()

  // closing before the node leaves the page lets the browser return focus to the opener
  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  useLayoutEffect(() => {
    const element = dialog.current
    if (isPresent || !element) return
    element.close()
    const exits = element.getAnimations({ subtree: true }).map((animation) => animation.finished)
    const timeout = new Promise((resolve) => window.setTimeout(resolve, LONGEST_EXIT_MS))
    void Promise.race([Promise.allSettled(exits), timeout]).then(() => safeToRemove())
  }, [isPresent, safeToRemove])

  return dialog
}
