import { useRef, useState } from 'react'
import { addDays, addMonths, todayString, ymd } from '../lib/calendar'
import { CalendarIcon, CalendarPanel, Popover } from './DatePicker'

interface Props {
  from: string
  to: string
  onChange: (from: string, to: string) => void
  /** 최대 기간(개월). 넘으면 끝 날짜를 고를 수 없게 막는다. */
  maxMonths?: number
}

/** 첫 클릭 = 시작일, 두 번째 클릭 = 종료일. 빠른 선택(올해·작년·최근 N개월)도 제공한다. */
export function DateRangePicker({ from, to, onChange, maxMonths }: Props) {
  const [open, setOpen] = useState(false)
  const [start, setStart] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const anchor = useRef<HTMLButtonElement>(null)
  const today = todayString()
  const y = Number(today.slice(0, 4))

  const presets: [string, string, string][] = [
    ['올해', ymd(y, 1, 1), ymd(y, 12, 31)],
    ['작년', ymd(y - 1, 1, 1), ymd(y - 1, 12, 31)],
    ['최근 3개월', addDays(addMonths(today, -2), 0), today],
    ['최근 6개월', addMonths(today, -5), today],
    ['최근 12개월', addMonths(today, -11), today],
  ]

  function close() {
    setOpen(false)
    setStart(null)
    setHover(null)
  }

  const limit = start && maxMonths ? addDays(addMonths(start, maxMonths), -1) : null
  const lo = start ? (hover && hover < start ? hover : start) : from
  const hi = start ? (hover && hover > start ? hover : start) : to

  return (
    <>
      <button ref={anchor} type="button" className="date-trigger range" onClick={() => (open ? close() : setOpen(true))}>
        <CalendarIcon />
        <span>
          {from.replaceAll('-', '.')} ~ {to.replaceAll('-', '.')}
        </span>
      </button>
      <Popover anchor={anchor} open={open} onClose={close}>
        <div className="range-pop">
          <ul className="range-presets">
            {presets.map(([label, f, t]) => (
              <li key={label}>
                <button
                  type="button"
                  className={f === from && t === to ? 'active' : ''}
                  onClick={() => {
                    onChange(f, t)
                    close()
                  }}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
          <div>
            <p className="range-hint">{start ? '끝 날짜를 고르세요' : '시작 날짜를 고르세요'}</p>
            <CalendarPanel
              initial={start ?? from}
              isSelected={(d) => d === lo || d === hi}
              inRange={(d) => d > lo && d < hi}
              isDisabled={(d) => (start && limit ? d > limit || d < addDays(addMonths(start, -maxMonths!), 1) : false)}
              onHover={setHover}
              onPick={(d) => {
                if (!start) {
                  setStart(d)
                  return
                }
                onChange(d < start ? d : start, d < start ? start : d)
                close()
              }}
            />
          </div>
        </div>
      </Popover>
    </>
  )
}
