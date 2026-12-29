import { create } from 'zustand'

const STORAGE_KEY = 'werewolf-motion'
const systemQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

interface MotionStore {
  reduced: boolean
  setReduced: (reduced: boolean) => void
}

// follows the device until the host picks a setting in the app
export const useMotionStore = create<MotionStore>((set) => ({
  reduced: readChoice() ?? systemQuery.matches,
  setReduced: (reduced) => {
    set({ reduced })
    try {
      localStorage.setItem(STORAGE_KEY, reduced ? 'reduced' : 'full')
    } catch {
      // without storage the choice lasts until the page is closed
    }
  },
}))

systemQuery.addEventListener('change', () => {
  if (readChoice() === undefined) useMotionStore.setState({ reduced: systemQuery.matches })
})
useMotionStore.subscribe(({ reduced }) => applyToPage(reduced))
applyToPage(useMotionStore.getState().reduced)

function readChoice(): boolean | undefined {
  try {
    const choice = localStorage.getItem(STORAGE_KEY)
    return choice === null ? undefined : choice === 'reduced'
  } catch {
    return undefined
  }
}

function applyToPage(reduced: boolean) {
  document.documentElement.dataset.motion = reduced ? 'reduced' : 'full'
}
