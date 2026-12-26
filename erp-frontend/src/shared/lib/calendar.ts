// 'YYYY-MM-DD' 문자열 기반 날짜 계산. 문자열 비교만으로 앞뒤를 가릴 수 있어 타임존 문제가 없다.

export function ymd(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

export function todayString(): string {
  const n = new Date()
  return ymd(n.getFullYear(), n.getMonth() + 1, n.getDate())
}

export function addMonths(date: string, step: number): string {
  const d = new Date(`${date.slice(0, 7)}-01T00:00:00`)
  d.setMonth(d.getMonth() + step)
  return ymd(d.getFullYear(), d.getMonth() + 1, 1)
}

export function addDays(date: string, step: number): string {
  const d = new Date(`${date}T00:00:00`)
  d.setDate(d.getDate() + step)
  return ymd(d.getFullYear(), d.getMonth() + 1, d.getDate())
}

/** 달력 한 장(6주 = 42칸)의 날짜. 앞뒤 달 날짜도 채운다. */
export function cellsOfMonth(y: number, m: number): string[] {
  const first = new Date(y, m - 1, 1)
  const start = new Date(y, m - 1, 1 - first.getDay())
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
    return ymd(d.getFullYear(), d.getMonth() + 1, d.getDate())
  })
}

/** 08:00 ~ 21:00 같은 시간 목록(분 단위 간격) */
export function timeSlots(from = '00:00', to = '23:30', stepMinutes = 30): string[] {
  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
  const out: string[] = []
  for (let t = toMin(from); t <= toMin(to); t += stepMinutes) {
    out.push(`${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`)
  }
  return out
}
