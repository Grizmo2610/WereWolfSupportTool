import { useSettingsStore } from '../store/settingsStore.ts'

type Tone = readonly [frequency: number, offset: number, length: number]

const NIGHTFALL: Tone[] = [[440, 0, 0.32], [349, 0.19, 0.38], [294, 0.37, 0.44]]
const DAYBREAK: Tone[] = [[392, 0, 0.25], [494, 0.14, 0.31], [587, 0.3, 0.42]]
const TIME_ALMOST_UP: Tone[] = [[440, 0, 0.19], [440, 0.27, 0.23]]
const NEW_MESSAGE: Tone[] = [[523, 0, 0.19], [659, 0.12, 0.27]]
const MAX_GAIN = 0.12
const ATTACK_SECONDS = 0.035
const MAX_DELAY_MS = 500

let context: AudioContext | undefined
let resuming: Promise<void> | undefined

export function unlockAudio(event: Event) {
  if (!event.isTrusted || !useSettingsStore.getState().sound) return
  try {
    context ??= new AudioContext()
    if (context.state === 'running' || resuming) return
    resuming = context.resume().catch(() => undefined).finally(() => { resuming = undefined })
  } catch {
    // Audio is optional on unsupported devices.
  }
}

async function playCue(tones: readonly Tone[]) {
  if (!context || document.hidden || !useSettingsStore.getState().sound) return
  const requestedAt = performance.now()
  if (context.state !== 'running') await resuming

  const { sound, volume } = useSettingsStore.getState()
  if (context.state !== 'running' || !sound || volume === 0 || document.hidden) return
  if (performance.now() - requestedAt > MAX_DELAY_MS) return

  try {
    const start = context.currentTime
    for (const [frequency, offset, length] of tones) {
      scheduleTone(context, frequency, start + offset, length, MAX_GAIN * volume / 100)
    }
  } catch {
    // A suspended or unavailable audio device must not interrupt the game.
  }
}

function scheduleTone(audio: AudioContext, frequency: number, start: number, length: number, volume: number) {
  const oscillator = audio.createOscillator()
  const envelope = audio.createGain()
  const end = start + length
  oscillator.frequency.value = frequency
  oscillator.connect(envelope).connect(audio.destination)
  envelope.gain.setValueAtTime(0, start)
  envelope.gain.linearRampToValueAtTime(volume, start + ATTACK_SECONDS)
  envelope.gain.linearRampToValueAtTime(0, end)
  oscillator.onended = () => {
    oscillator.disconnect()
    envelope.disconnect()
  }
  oscillator.start(start)
  oscillator.stop(end)
}

export const playNightfall = () => playCue(NIGHTFALL)
export const playDaybreak = () => playCue(DAYBREAK)
export const playTimeAlmostUp = () => playCue(TIME_ALMOST_UP)
export const playNewMessage = () => playCue(NEW_MESSAGE)
