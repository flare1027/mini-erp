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
  const [pick, setPick] = useState('')

  const candidates = users.filter((u) => u.userId !== me?.userId && !receiverIds.includes(u.userId))
  const nameOf = (id: string) => users.find((u) => u.userId === id)?.userName ?? id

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
        <label>
          받는 사람
          <div className="receiver-box">
            {receiverIds.map((id) => (
              <span key={id} className="tag">
                {nameOf(id)}
                <button type="button" onClick={() => setReceiverIds(receiverIds.filter((r) => r !== id))} aria-label="제거">
                  ×
                </button>
              </span>
            ))}
            <select
              value={pick}
              onChange={(e) => {
                if (e.target.value) setReceiverIds([...receiverIds, e.target.value])
                setPick('')
              }}
            >
              <option value="">+ 받는 사람 추가</option>
              {candidates.map((u) => (
                <option key={u.userId} value={u.userId}>
                  {u.userName} ({u.deptName ?? '미배정'} {u.positionName ?? ''})
                </option>
              ))}
            </select>
          </div>
        </label>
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
