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

export type AiReply =
  | { type: 'rule'; rule: Rule }
  | { type: 'question'; text: string }
  | { type: 'refusal'; text: string }

export type CheckResult =
  | { ok: true; reply: AiReply; extraMachines: MachineId[] }
  | { ok: false; problem: string }

export type ExpectedReply =
  | { type: 'rule'; machines: MachineId[]; earliestStart?: string; latestEnd?: string; until: string }
  | { type: 'question' }
  | { type: 'refusal' }
