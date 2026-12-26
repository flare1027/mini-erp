export const isHalfDay = (type: string) => type.startsWith('HALF')

/** 서버(LeaveService)와 같은 규칙: 반차 0.5일, 그 외는 주말을 뺀 평일 수. */
export function countLeaveDays(type: string, start: string, end: string): number {
  if (!start) return 0
  if (isHalfDay(type)) return 0.5
  if (!end || end < start) return 0
  let count = 0
  const d = new Date(`${start}T00:00:00`)
  const last = new Date(`${end}T00:00:00`)
  while (d <= last) {
    const dow = d.getDay()
    if (dow !== 0 && dow !== 6) count++
    d.setDate(d.getDate() + 1)
  }
  return count
}
