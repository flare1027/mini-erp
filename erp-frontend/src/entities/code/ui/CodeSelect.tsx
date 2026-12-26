import { useCodes } from '../api'

interface Props {
  groupCode: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  id?: string
}

export function CodeSelect({ groupCode, value, onChange, placeholder = '선택', id }: Props) {
  const { data = [] } = useCodes(groupCode)
  return (
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{placeholder}</option>
      {data.map((c) => (
        <option key={c.code} value={c.code}>
          {c.codeName}
        </option>
      ))}
    </select>
  )
}
