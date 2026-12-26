const TONE: Record<string, string> = {
  REQUESTED: 'warn',
  APPROVED: 'ok',
  REJECTED: 'bad',
  CANCELED: 'mute',
  PLANNED: 'mute',
  IN_PROGRESS: 'info',
  DONE: 'ok',
  HOLD: 'warn',
  TODO: 'mute',
  DOING: 'info',
  ACTIVE: 'ok',
  LOCKED: 'warn',
  RETIRED: 'mute',
}

export function StatusBadge({ code, label }: { code: string; label?: string | null }) {
  return <span className={`badge badge-${TONE[code] ?? 'mute'}`}>{label ?? code}</span>
}
