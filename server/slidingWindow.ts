export class SlidingWindow {
  private readonly hits: number[] = []
  private readonly count: number
  private readonly windowMs: number

  constructor(count: number, windowMs: number) {
    this.count = count
    this.windowMs = windowMs
  }

  // returns 0 when the hit is accepted, otherwise how long to wait
  take(now: number): number {
    while (this.hits[0] !== undefined && this.hits[0] <= now - this.windowMs) this.hits.shift()
    if (this.hits.length >= this.count) return (this.hits[0] ?? now) + this.windowMs - now
    this.hits.push(now)
    return 0
  }
}
