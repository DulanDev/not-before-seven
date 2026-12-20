export type MachineId = 'boiler' | 'dryer' | 'compressor'

export type Machine = { id: MachineId; name: string; powerKw: number; hours: number }

export type Rule = {
  machines: MachineId[]
  earliestStart?: string
  latestEnd?: string
  until: string
  reason: string
}

export type Plan = { starts: Record<MachineId, string>; cost: number; peakKw: number }
