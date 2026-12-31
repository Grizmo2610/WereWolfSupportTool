import { useEffect, type RefObject } from 'react'

const SMALLEST_KEYBOARD_PX = 80
const TIGHT_HEIGHT_PX = 300

// a mobile keyboard covers the page without resizing it, so the game shrinks to the part still in view
export function useGameViewport(shell: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const viewport = window.visualViewport
    const element = shell.current
    if (!viewport || !element) return
    let frame = 0

    function fit() {
      if (!viewport || !element) return
      const isTyping = element.contains(document.activeElement) && document.activeElement instanceof HTMLInputElement
      const isCovered = viewport.scale === 1 && window.innerHeight - viewport.height >= SMALLEST_KEYBOARD_PX
      if (!isTyping || !isCovered) {
        delete element.dataset.typing
        element.style.removeProperty('--game-height')
        element.style.removeProperty('--game-top')
        return
      }
      element.dataset.typing = viewport.height < TIGHT_HEIGHT_PX ? 'tight' : 'on'
      element.style.setProperty('--game-height', viewport.height + 'px')
      element.style.setProperty('--game-top', viewport.offsetTop + 'px')
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(fit)
    }

    viewport.addEventListener('resize', schedule)
    viewport.addEventListener('scroll', schedule)
    element.addEventListener('focusin', schedule)
    element.addEventListener('focusout', schedule)
    return () => {
      cancelAnimationFrame(frame)
      viewport.removeEventListener('resize', schedule)
      viewport.removeEventListener('scroll', schedule)
      element.removeEventListener('focusin', schedule)
      element.removeEventListener('focusout', schedule)
    }
  }, [shell])
}
