import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { addMonths, cellsOfMonth, todayString, ymd } from '../lib/calendar'

// 브라우저 기본 date 입력 대신 쓰는 달력 팝오버. 제목을 누르면 월 → 연도 보기로 펼쳐진다.
// 모달 안(overflow: auto)에서도 잘리지 않게 body에 포털로 띄우고 위치를 직접 계산한다.

type View = 'day' | 'month' | 'year'
const WEEK = ['일', '월', '화', '수', '목', '금', '토']

interface PanelProps {
  /** 처음 보여줄 날짜(YYYY-MM-DD) */
  initial: string
  isSelected: (d: string) => boolean
  inRange?: (d: string) => boolean
  isDisabled?: (d: string) => boolean
  onPick: (d: string) => void
  onHover?: (d: string | null) => void
}

export function CalendarPanel({ initial, isSelected, inRange, isDisabled, onPick, onHover }: PanelProps) {
  const [cursor, setCursor] = useState(() => initial.slice(0, 7) + '-01')
  const [view, setView] = useState<View>('day')
  const today = todayString()
  const y = Number(cursor.slice(0, 4))
  const m = Number(cursor.slice(5, 7))
  const decadeStart = Math.floor(y / 12) * 12

  function move(step: number) {
    if (view === 'day') setCursor(addMonths(cursor, step))
    else if (view === 'month') setCursor(ymd(y + step, m, 1))
    else setCursor(ymd(y + step * 12, m, 1))
  }

  return (
    <div className="cal" onMouseLeave={() => onHover?.(null)}>
      <div className="cal-head">
        <button type="button" className="cal-nav" onClick={() => move(-1)} aria-label="이전">
          ‹
        </button>
        <button
          type="button"
          className="cal-title"
          onClick={() => setView(view === 'day' ? 'month' : 'year')}
          disabled={view === 'year'}
        >
          {view === 'day' && `${y}년 ${m}월`}
          {view === 'month' && `${y}년`}
          {view === 'year' && `${decadeStart} – ${decadeStart + 11}`}
          {view !== 'year' && <span className="cal-caret">▾</span>}
        </button>
        <button type="button" className="cal-nav" onClick={() => move(1)} aria-label="다음">
          ›
        </button>
      </div>

      {view === 'day' && (
        <div className="cal-grid">
          {WEEK.map((w, i) => (
            <span key={w} className={`cal-week ${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}`}>
              {w}
            </span>
          ))}
          {cellsOfMonth(y, m).map((d) => {
            const out = d.slice(0, 7) !== cursor.slice(0, 7)
            const disabled = isDisabled?.(d) ?? false
            const dow = new Date(`${d}T00:00:00`).getDay()
            const cls = [
              'cal-day',
              out && 'out',
              d === today && 'today',
              inRange?.(d) && 'in-range',
              isSelected(d) && 'selected',
              dow === 0 && 'sun',
              dow === 6 && 'sat',
            ]
              .filter(Boolean)
              .join(' ')
            return (
              <button
                key={d}
                type="button"
                className={cls}
                disabled={disabled}
                onMouseEnter={() => onHover?.(d)}
                onClick={() => onPick(d)}
              >
                {Number(d.slice(8))}
              </button>
            )
          })}
        </div>
      )}

      {view === 'month' && (
        <div className="cal-grid cal-grid-3">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((mm) => (
            <button
              key={mm}
              type="button"
              className={`cal-cell ${mm === m ? 'selected' : ''}`}
              onClick={() => {
                setCursor(ymd(y, mm, 1))
                setView('day')
              }}
            >
              {mm}월
            </button>
          ))}
        </div>
      )}

      {view === 'year' && (
        <div className="cal-grid cal-grid-3">
          {Array.from({ length: 12 }, (_, i) => decadeStart + i).map((yy) => (
            <button
              key={yy}
              type="button"
              className={`cal-cell ${yy === y ? 'selected' : ''} ${yy === Number(today.slice(0, 4)) ? 'today' : ''}`}
              onClick={() => {
                setCursor(ymd(yy, m, 1))
                setView('month')
              }}
            >
              {yy}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** 트리거 아래(공간이 없으면 위)에 붙는 포털 팝오버 */
export function Popover({
  anchor,
  open,
  onClose,
  children,
}: {
  anchor: React.RefObject<HTMLElement | null>
  open: boolean
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)

  useLayoutEffect(() => {
    if (!open) return
    function place() {
      const a = anchor.current?.getBoundingClientRect()
      const p = ref.current?.getBoundingClientRect()
      if (!a) return
      const h = p?.height ?? 340
      const w = p?.width ?? 300
      const below = a.bottom + 6 + h <= window.innerHeight
      setPos({
        top: below ? a.bottom + 6 : Math.max(8, a.top - 6 - h),
        left: Math.min(Math.max(8, a.left), window.innerWidth - w - 8),
      })
    }
    place()
    const raf = requestAnimationFrame(place) // 팝오버 실제 크기를 잰 뒤 한 번 더 맞춘다
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, anchor])

  useEffect(() => {
    if (!open) return
    function onDown(e: MouseEvent) {
      const t = e.target as Node
      if (!ref.current?.contains(t) && !anchor.current?.contains(t)) onClose()
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose, anchor])

  if (!open) return null
  return createPortal(
    <div
      ref={ref}
      className="popover"
      style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      {children}
    </div>,
    document.body,
  )
}

interface DatePickerProps {
  value: string
  onChange: (value: string) => void
  min?: string
  max?: string
  placeholder?: string
  required?: boolean
  disabled?: boolean
  className?: string
  'aria-label'?: string
}

export function DatePicker({ value, onChange, min, max, placeholder = '날짜 선택', required, disabled, className, ...rest }: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)

  return (
    <>
      <button
        ref={anchor}
        type="button"
        className={`date-trigger ${value ? '' : 'empty'} ${className ?? ''}`}
        onClick={() => setOpen(!open)}
        disabled={disabled}
        aria-label={rest['aria-label']}
        aria-haspopup="dialog"
      >
        <CalendarIcon />
        <span>{value ? formatKo(value) : placeholder}</span>
      </button>
      {/* 폼 required 검증을 위해 숨은 입력을 둔다 */}
      {required && <input className="sr-only-input" tabIndex={-1} value={value} required onChange={() => {}} />}
      <Popover anchor={anchor} open={open} onClose={() => setOpen(false)}>
        <CalendarPanel
          initial={value || (min && min > todayString() ? min : todayString())}
          isSelected={(d) => d === value}
          isDisabled={(d) => (min ? d < min : false) || (max ? d > max : false)}
          onPick={(d) => {
            onChange(d)
            setOpen(false)
          }}
        />
        <div className="cal-foot">
          <button
            type="button"
            className="btn-text"
            onClick={() => {
              onChange(todayString())
              setOpen(false)
            }}
          >
            오늘
          </button>
          {!required && value && (
            <button
              type="button"
              className="btn-text"
              onClick={() => {
                onChange('')
                setOpen(false)
              }}
            >
              지우기
            </button>
          )}
        </div>
      </Popover>
    </>
  )
}

export function CalendarIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
    </svg>
  )
}

function formatKo(d: string) {
  const dow = ['일', '월', '화', '수', '목', '금', '토'][new Date(`${d}T00:00:00`).getDay()]
  return `${d.slice(0, 4)}.${d.slice(5, 7)}.${d.slice(8, 10)} (${dow})`
}
