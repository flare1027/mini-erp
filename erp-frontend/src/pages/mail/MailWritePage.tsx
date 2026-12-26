import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useMe } from '../../entities/auth/api'
import { useSendMail } from '../../entities/mail/api'
import { useUserOptions } from '../../entities/org/api'

interface ReplyState {
  receiverIds?: string[]
  subject?: string
}

export function MailWritePage() {
  const navigate = useNavigate()
  const reply = (useLocation().state as ReplyState | null) ?? {}
  const { data: me } = useMe()
  const { data: users = [] } = useUserOptions()
  const send = useSendMail()
  const [receiverIds, setReceiverIds] = useState<string[]>(reply.receiverIds ?? [])
  const [subject, setSubject] = useState(reply.subject ?? '')
  const [content, setContent] = useState('')
  const [keyword, setKeyword] = useState('')
  const [active, setActive] = useState(0)

  const q = keyword.trim().toLowerCase()
  const candidates = q
    ? users.filter(
        (u) =>
          u.userId !== me?.userId &&
          !receiverIds.includes(u.userId) &&
          [u.userName, u.email, u.userId, u.deptName].some((v) => v?.toLowerCase().includes(q)),
      )
    : []
  const userOf = (id: string) => users.find((u) => u.userId === id)

  function add(id: string) {
    setReceiverIds([...receiverIds, id])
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
      e.preventDefault() // 받는 사람 칸에서 Enter가 폼 전송이 되지 않게
      if (candidates[active]) add(candidates[active].userId)
    } else if (e.key === 'Backspace' && keyword === '' && receiverIds.length > 0) {
      setReceiverIds(receiverIds.slice(0, -1))
    } else if (e.key === 'Escape') {
      setKeyword('')
    }
  }

  return (
    <section>
      <h1>메일 쓰기</h1>
      <form
        className="form panel"
        onSubmit={(e) => {
          e.preventDefault()
          send.mutate({ receiverIds, subject, content }, { onSuccess: () => navigate('/mail/sent') })
        }}
      >
        <div className="field">
          <span className="field-label">받는 사람</span>
          <div className="receiver-box">
            {receiverIds.map((id) => {
              const u = userOf(id)
              return (
                <span key={id} className="tag" title={u?.email ?? undefined}>
                  <strong>{u?.userName ?? id}</strong>
                  {u?.email && <span className="tag-email">&lt;{u.email}&gt;</span>}
                  <button type="button" onClick={() => setReceiverIds(receiverIds.filter((r) => r !== id))} aria-label="제거">
                    ×
                  </button>
                </span>
              )
            })}
            <div className="autocomplete">
              <input
                value={keyword}
                placeholder={receiverIds.length === 0 ? '이름이나 메일 주소로 검색' : ''}
                onChange={(e) => {
                  setKeyword(e.target.value)
                  setActive(0)
                }}
                onKeyDown={onKeyDown}
                aria-label="받는 사람 검색"
              />
              {q && (
                <ul className="autocomplete-list" role="listbox">
                  {candidates.length === 0 && <li className="autocomplete-empty">일치하는 사람이 없습니다.</li>}
                  {candidates.map((u, i) => (
                    <li
                      key={u.userId}
                      role="option"
                      aria-selected={i === active}
                      className={i === active ? 'active' : undefined}
                      onMouseEnter={() => setActive(i)}
                      onMouseDown={(e) => {
                        e.preventDefault() // 입력창 포커스를 유지한 채 선택
                        add(u.userId)
                      }}
                    >
                      <span className="avatar sm">{u.userName.slice(0, 1)}</span>
                      <span className="autocomplete-main">
                        <strong>
                          {u.userName} <span className="muted">{u.positionName ?? ''}</span>
                        </strong>
                        <span className="muted small">{u.email ?? u.userId}</span>
                      </span>
                      <span className="muted small">{u.deptName ?? '부서 미배정'}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
        <label>
          제목
          <input value={subject} maxLength={200} required onChange={(e) => setSubject(e.target.value)} />
        </label>
        <label>
          내용
          <textarea rows={12} value={content} required onChange={(e) => setContent(e.target.value)} />
        </label>
        {send.error && <p className="error">{send.error.message}</p>}
        <div className="form-actions">
          <button type="button" onClick={() => navigate(-1)}>
            취소
          </button>
          <button type="submit" className="btn-primary" disabled={send.isPending || receiverIds.length === 0}>
            보내기
          </button>
        </div>
      </form>
    </section>
  )
}
