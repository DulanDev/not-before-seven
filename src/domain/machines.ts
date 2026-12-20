import type { Machine } from './types'

export const siteLimitKw = 1500

// The order matters: on a tie the planner keeps the first plan it finds.
export const machines: Machine[] = [
  { id: 'boiler', name: 'Electric boiler', powerKw: 1000, hours: 3 },
  { id: 'dryer', name: 'Dryer', powerKw: 600, hours: 2 },
  { id: 'compressor', name: 'Compressor', powerKw: 400, hours: 4 },
]
