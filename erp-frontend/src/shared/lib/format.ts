/** 서버 LocalDateTime/LocalDate 문자열(ISO, 타임존 없음)을 화면용으로 자른다. */
export function fmtDate(value?: string | null): string {
  return value ? value.slice(0, 10) : '-'
}

export function fmtDateTime(value?: string | null): string {
  return value ? value.slice(0, 16).replace('T', ' ') : '-'
}

export function fmtTime(value?: string | null): string {
  return value ? value.slice(11, 16) : ''
}

/** Date → 'YYYY-MM-DD' (로컬 기준) */
export function toDateString(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
