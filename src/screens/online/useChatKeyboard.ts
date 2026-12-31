import { useEffect, type RefObject } from 'react'

export function useChatKeyboard(composer: RefObject<HTMLFormElement | null>) {
  useEffect(() => {
    const viewport = window.visualViewport
    const form = composer.current
    const page = form?.closest<HTMLElement>('.online-page')
    if (!form || !page || !viewport) return

    let frame = 0
    function keepComposerVisible() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (!form?.contains(document.activeElement) || !viewport || !page) {
          page?.style.removeProperty('--online-keyboard')
          return
        }
        // A mobile keyboard can shrink the visual viewport without changing the layout viewport.
        const covered = Math.max(0, window.innerHeight - viewport.height)
        if (viewport.scale !== 1 || covered < 80) {
          page.style.removeProperty('--online-keyboard')
          return
        }
        const bottom = form.getBoundingClientRect().bottom
        page.style.setProperty('--online-keyboard', covered + 'px')
        const obscured = bottom - viewport.offsetTop - viewport.height + 8
        if (obscured > 0) window.scrollBy(0, obscured)
      })
    }

    viewport.addEventListener('resize', keepComposerVisible)
    form.addEventListener('focusin', keepComposerVisible)
    form.addEventListener('focusout', keepComposerVisible)
    return () => {
      cancelAnimationFrame(frame)
      viewport.removeEventListener('resize', keepComposerVisible)
      form.removeEventListener('focusin', keepComposerVisible)
      form.removeEventListener('focusout', keepComposerVisible)
      page.style.removeProperty('--online-keyboard')
    }
  }, [composer])
}
