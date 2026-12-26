import { useState } from 'react'
import { useProjectSearch } from '../api'

interface Props {
  value: { projectId: number; projectName: string } | null
  onChange: (project: { projectId: number; projectName: string } | null) => void
}

/** 프로젝트 이름 한 글자만 쳐도 후보가 뜨는 단일 선택 입력. */
export function ProjectPicker({ value, onChange }: Props) {
  const [keyword, setKeyword] = useState('')
  const [active, setActive] = useState(0)
  const q = keyword.trim()
  const { data } = useProjectSearch(q)
  const candidates = q ? (data?.content ?? []) : []

  function pick(projectId: number, projectName: string) {
    onChange({ projectId, projectName })
    setKeyword('')
    setActive(0)
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown' && candidates.length > 0) {
      e.preventDefault()
      setActive((active + 1) % candidates.length)
    } else if (e.key === 'ArrowUp' && candidates.length > 0) {
      e.preventDefault()
      setActive((active - 1 + candidates.length) % candidates.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const c = candidates[active]
      if (c) pick(c.projectId, c.projectName)
    } else if (e.key === 'Backspace' && keyword === '' && value) {
      onChange(null)
    } else if (e.key === 'Escape') {
      setKeyword('')
    }
  }

  return (
    <div className="field">
      <span className="field-label">프로젝트</span>
      <div className="receiver-box">
        {value ? (
          <span className="tag">
            <strong>{value.projectName}</strong>
            <button type="button" onClick={() => onChange(null)} aria-label="프로젝트 연결 해제">
              ×
            </button>
          </span>
        ) : (
          <div className="autocomplete">
            <input
              value={keyword}
              placeholder="프로젝트 이름으로 검색 (선택)"
              onChange={(e) => {
                setKeyword(e.target.value)
                setActive(0)
              }}
              onKeyDown={onKeyDown}
              aria-label="프로젝트 검색"
            />
            {q && (
              <ul className="autocomplete-list" role="listbox">
                {candidates.length === 0 && <li className="autocomplete-empty">일치하는 프로젝트가 없습니다.</li>}
                {candidates.map((p, i) => (
                  <li
                    key={p.projectId}
                    role="option"
                    aria-selected={i === active}
                    className={i === active ? 'active' : undefined}
                    onMouseEnter={() => setActive(i)}
                    onMouseDown={(e) => {
                      e.preventDefault()
                      pick(p.projectId, p.projectName)
                    }}
                  >
                    <span className="autocomplete-main">
                      <strong>{p.projectName}</strong>
                      <span className="muted small">
                        {p.startDate} ~ {p.endDate} · PM {p.managerName}
                      </span>
                    </span>
                    <span className="muted small">{p.statusName ?? p.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
