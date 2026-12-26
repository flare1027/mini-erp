import { timeSlots } from '../lib/calendar'
import { DatePicker } from './DatePicker'

interface Props {
  /** 'YYYY-MM-DDTHH:mm' */
  value: string
  onChange: (value: string) => void
  min?: string
  required?: boolean
  stepMinutes?: number
  fromTime?: string
  toTime?: string
}

/** 날짜는 달력 팝오버로, 시간은 간격 단위 목록으로 고른다. */
export function DateTimePicker({ value, onChange, min, required, stepMinutes = 30, fromTime = '00:00', toTime = '23:30' }: Props) {
  const date = value.slice(0, 10)
  const time = value.slice(11, 16)
  const slots = timeSlots(fromTime, toTime, stepMinutes)
  if (time && !slots.includes(time)) slots.push(time)

  return (
    <span className="datetime-picker">
      <DatePicker value={date} min={min?.slice(0, 10)} required={required} onChange={(d) => onChange(`${d}T${time || fromTime}`)} />
      <select
        value={time}
        onChange={(e) => onChange(`${date}T${e.target.value}`)}
        aria-label="시간"
        required={required}
      >
        {slots.sort().map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
    </span>
  )
}
