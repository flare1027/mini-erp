import { useRef, useState } from 'react'
import { addMonths } from '../lib/calendar'
import { CalendarIcon, Popover } from './DatePicker'

/** 'YYYY-MM' 선택. ‹ › 로 한 달씩, 가운데를 누르면 연도·월 달력이 펼쳐진다. */
export function MonthPicker({ value, onChange }: { value: string; onChange: (month: string) => void }) {
  const [open, setOpen] = useState(false)
  const [year, setYear] = useState(Number(value.slice(0, 4)))
  const anchor = useRef<HTMLButtonElement>(null)
  const cur = Number(value.slice(5, 7))
  const shift = (step: number) => onChange(addMonths(`${value}-01`, step).slice(0, 7))

  return (
    <span className="month-picker">
      <button type="button" className="cal-nav" onClick={() => shift(-1)} aria-label="이전 달">
        ‹
      </button>
      <button
        ref={anchor}
        type="button"
        className="date-trigger month"
        onClick={() => {
          setYear(Number(value.slice(0, 4)))
          setOpen(!open)
        }}
      >
        <CalendarIcon />
        <span>
          {value.slice(0, 4)}년 {cur}월
        </span>
      </button>
      <button type="button" className="cal-nav" onClick={() => shift(1)} aria-label="다음 달">
        ›
      </button>
      <Popover anchor={anchor} open={open} onClose={() => setOpen(false)}>
        <div className="cal">
          <div className="cal-head">
            <button type="button" className="cal-nav" onClick={() => setYear(year - 1)} aria-label="이전 해">
              ‹
            </button>
            <strong className="cal-title">{year}년</strong>
            <button type="button" className="cal-nav" onClick={() => setYear(year + 1)} aria-label="다음 해">
              ›
            </button>
          </div>
          <div className="cal-grid cal-grid-3">
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
              const v = `${year}-${String(m).padStart(2, '0')}`
              return (
                <button
                  key={m}
                  type="button"
                  className={`cal-cell ${v === value ? 'selected' : ''}`}
                  onClick={() => {
                    onChange(v)
                    setOpen(false)
                  }}
                >
                  {m}월
                </button>
              )
            })}
          </div>
        </div>
      </Popover>
    </span>
  )
}
