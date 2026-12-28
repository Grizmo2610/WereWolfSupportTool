const TEETH = [0, 45, 90, 135]

export function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="2.5" />
      <circle cx="12" cy="12" r="6.5" />
      {TEETH.map((angle) => (
        <path key={angle} d="M12 2.5v3M12 18.5v3" strokeWidth="3" strokeLinecap="round" transform={`rotate(${angle} 12 12)`} />
      ))}
    </svg>
  )
}
