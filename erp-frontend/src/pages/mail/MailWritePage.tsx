import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import type { AttachmentItem } from '../../entities/attachment/api'
import { AttachmentBox } from '../../entities/attachment/ui/AttachmentBox'
import { useSendMail } from '../../entities/mail/api'
import { UserPicker } from '../../entities/org/ui/UserPicker'
import { MailboxShell } from './MailboxShell'

interface ReplyState {
  receiverIds?: string[]
  subject?: string
}

export function MailWritePage() {
  const navigate = useNavigate()
  const reply = (useLocation().state as ReplyState | null) ?? {}
  const send = useSendMail()
  const [receiverIds, setReceiverIds] = useState<string[]>(reply.receiverIds ?? [])
  const [subject, setSubject] = useState(reply.subject ?? '')
  const [content, setContent] = useState('')
  const [files, setFiles] = useState<AttachmentItem[]>([])
  return (
    <MailboxShell>
      <form
        className="form panel mailbox-compose"
        onSubmit={(e) => {
          e.preventDefault()
          send.mutate(
            { receiverIds, subject, content, attachmentIds: files.map((f) => f.attachmentId) },
            { onSuccess: () => navigate('/mail/sent') },
          )
        }}
      >
        <h1>메일 쓰기</h1>
        <UserPicker value={receiverIds} onChange={setReceiverIds} />
        <label>
          제목
          <input value={subject} maxLength={200} required onChange={(e) => setSubject(e.target.value)} />
        </label>
        <label>
          내용
          <textarea rows={12} value={content} required onChange={(e) => setContent(e.target.value)} />
        </label>
        <div className="mail-attach">
          <span className="mail-attach-label">첨부파일</span>
          <AttachmentBox files={files} onChange={setFiles} />
        </div>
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
    </MailboxShell>
  )
}
