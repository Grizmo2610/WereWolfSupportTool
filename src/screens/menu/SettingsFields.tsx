import { useId } from 'react'

import { playDaybreak } from '../../audio/cues.ts'
import { Button } from '../../components/Button.tsx'
import { MotionSwitch } from '../../components/MotionSwitch.tsx'
import { OptionSwitch } from '../../components/OptionSwitch.tsx'
import { uiText } from '../../content/ui.ts'
import { useSettingsStore } from '../../store/settingsStore.ts'

const SETTING_GROUP = 'control-panel min-w-0 space-y-3 rounded-xl border px-3 pt-1 pb-3 sm:px-4'
const GROUP_TITLE = 'px-2 font-display text-lg font-extrabold'

export function SettingsFields() {
  const { settings } = uiText
  const { scenery, sound, volume, vibration, update } = useSettingsStore()
  const volumeId = useId()

  return (
    <div className="space-y-5">
      <fieldset className={SETTING_GROUP}>
        <legend className={GROUP_TITLE}>{settings.appearance}</legend>
        <MotionSwitch />
        <OptionSwitch label={settings.scenery} checked={scenery} onChange={(value) => update({ scenery: value })} />
      </fieldset>
      <fieldset className={SETTING_GROUP}>
        <legend className={GROUP_TITLE}>{settings.audio}</legend>
        <OptionSwitch label={settings.sound} checked={sound} onChange={(value) => update({ sound: value })} />
        <div className="control-surface rounded-xl border px-4 pt-2">
          <div className="flex justify-between gap-2">
            <label htmlFor={volumeId}>{settings.volume}</label>
            <span aria-hidden="true" className="tabular-nums text-text-2">{volume}%</span>
          </div>
          <input
            id={volumeId}
            className="block h-12 w-full cursor-pointer rounded-md accent-brass"
            type="range"
            min={0}
            max={100}
            value={volume}
            aria-valuetext={`${volume}%`}
            onChange={(event) => update({ volume: event.currentTarget.valueAsNumber })}
          />
        </div>
        <OptionSwitch label={settings.vibration} checked={vibration} onChange={(value) => update({ vibration: value })} />
        <Button tone="secondary" disabled={!sound || volume === 0} onClick={() => void playDaybreak()}>{settings.preview}</Button>
      </fieldset>
      <fieldset className={SETTING_GROUP}>
        <legend className={GROUP_TITLE}>{settings.language}</legend>
        <label className="control-surface flex min-h-12 items-center gap-3 rounded-xl border px-4 py-2">
          <input type="radio" name="language" value="vi" lang="vi" defaultChecked className="size-5 accent-brass" />
          {settings.vietnamese}
        </label>
      </fieldset>
    </div>
  )
}
