const SECONDS_PER_MINUTE = 60

export function DiscussionTimer({ seconds }: { seconds: number }) {
  const minutes = Math.floor(seconds / SECONDS_PER_MINUTE)
  const rest = String(seconds % SECONDS_PER_MINUTE).padStart(2, '0')
  return <p className="text-center font-display text-7xl font-extrabold tabular-nums">{minutes}:{rest}</p>
}
