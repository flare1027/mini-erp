export function won(n: number): string {
  return n.toLocaleString('ko-KR')
}

const DIGITS = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구']
const SMALL = ['', '십', '백', '천']
const BIG = ['', '만', '억', '조']

/** 138500 → '일십삼만팔천오백' (결재 문서의 한글 금액 표기) */
export function koreanAmount(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return '영'
  let out = ''
  let group = 0
  let rest = Math.floor(n)
  while (rest > 0) {
    const chunk = rest % 10000
    if (chunk > 0) {
      let part = ''
      const s = String(chunk).padStart(4, '0')
      for (let i = 0; i < 4; i++) {
        const d = Number(s[i])
        if (d > 0) part += DIGITS[d] + SMALL[3 - i]
      }
      out = part + BIG[group] + out
    }
    rest = Math.floor(rest / 10000)
    group++
  }
  return out
}
