import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { AttachmentList } from '../../entities/attachment/ui/AttachmentBox'
import { useMe } from '../../entities/auth/api'
import { useDeleteMail, useMail, useMails, type MailBox, type MailListItem } from '../../entities/mail/api'
import { fmtDateTime } from '../../shared/lib/format'
import { Icon } from '../../shared/ui/Icon'
import { Pagination } from '../../shared/ui/Pagination'
import { MailboxShell } from './MailboxShell'

/** 오늘이면 시각, 올해면 월·일, 그 외에는 연도까지 */
function listTime(value: string) {
  const d = new Date(value)
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  if (d.toDateString() === now.toDateString()) return `${pad(d.getHours())}:${pad(d.getMinutes())}`
  if (d.getFullYear() === now.getFullYear()) return `${d.getMonth() + 1}월 ${d.getDate()}일`
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`
}

function Avatar({ name }: { name: string }) {
  return <span className="avatar mail-avatar">{name.slice(0, 1)}</span>
}

export function MailListPage({ box }: { box: MailBox }) {
  const params = useParams()
  const selected = params.mailId ? Number(params.mailId) : null
  const navigate = useNavigate()
  const [input, setInput] = useState('')
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)
  const { data, error, isPending } = useMails(box, keyword, page)
  const inbox = box === 'inbox'

  return (
    <MailboxShell>
      <div className={`mailbox-list panel${selected ? ' has-selection' : ''}`}>
        <div className="mail-list-head">
          <h1>{inbox ? '받은 메일함' : '보낸 메일함'}</h1>
          {data && <span className="muted small">{data.totalElements}통</span>}
        </div>
        <form
          className="mail-search"
          onSubmit={(e) => {
            e.preventDefault()
            setKeyword(input.trim())
            setPage(1)
          }}
        >
          <input placeholder="제목 검색" value={input} onChange={(e) => setInput(e.target.value)} />
        </form>

        {isPending && <p className="muted">불러오는 중…</p>}
        {error && <p className="error">{error.message}</p>}
        {data && (
          <>
            <ul className="mail-items">
              {data.content.length === 0 && <li className="empty">메일이 없습니다.</li>}
              {data.content.map((m) => (
                <MailRow
                  key={m.mailId}
                  mail={m}
                  inbox={inbox}
                  active={m.mailId === selected}
                  onOpen={() => navigate(`/mail/${box}/${m.mailId}`)}
                />
              ))}
            </ul>
            <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
          </>
        )}
      </div>

      <div className={`mailbox-reader panel${selected ? ' has-selection' : ''}`}>
        {selected ? (
          <MailReader key={selected} id={selected} box={box} />
        ) : (
          <div className="mail-reader-empty">
            <Icon name="mail" size={40} />
            <p>읽을 메일을 선택하세요.</p>
          </div>
        )}
      </div>
    </MailboxShell>
  )
}

function MailRow({ mail, inbox, active, onOpen }: { mail: MailListItem; inbox: boolean; active: boolean; onOpen: () => void }) {
  const who = inbox ? mail.senderName : (mail.receivers ?? '')
  const unread = inbox && !mail.readAt
  return (
    <li>
      <button type="button" className={`mail-item${active ? ' active' : ''}${unread ? ' unread' : ''}`} onClick={onOpen}>
        <Avatar name={who || '?'} />
        <span className="mail-item-body">
          <span className="mail-item-top">
            <span className="mail-item-who">{inbox ? who : `받는 사람: ${who}`}</span>
            <span className="mail-item-time">{listTime(mail.sentAt)}</span>
          </span>
          <span className="mail-item-subject">
            {unread && <span className="dot" aria-label="안 읽음" />}
            <span className="mail-item-subject-text">{mail.subject}</span>
            {mail.attachmentCount > 0 && (
              <span className="mail-item-clip" aria-label={`첨부 ${mail.attachmentCount}개`}>
                <Icon name="paperclip" size={13} />
              </span>
            )}
          </span>
          <span className="mail-item-preview">{mail.preview}</span>
        </span>
      </button>
    </li>
  )
}

function MailReader({ id, box }: { id: number; box: MailBox }) {
  const navigate = useNavigate()
  const { data: me } = useMe()
  const { data: mail, error, isPending } = useMail(id)
  const remove = useDeleteMail()

  if (isPending) return <p className="muted">불러오는 중…</p>
  if (error) return <p className="error">{error.message}</p>
  const mine = mail.senderId === me?.userId

  return (
    <article className="mail-reader">
      <div className="mail-reader-bar">
        <button type="button" className="btn-text mail-back" onClick={() => navigate(`/mail/${box}`)}>
          ← 목록
        </button>
        <div className="actions">
          {!mine && (
            <Link
              className="btn"
              to="/mail/write"
              state={{ receiverIds: [mail.senderId], subject: `RE: ${mail.subject}` }}
            >
              답장
            </Link>
          )}
          <button
            type="button"
            className="btn-danger"
            disabled={remove.isPending}
            onClick={() =>
              confirm('내 메일함에서 삭제할까요?') && remove.mutate(id, { onSuccess: () => navigate(`/mail/${box}`) })
            }
          >
            삭제
          </button>
        </div>
      </div>
      <h2 className="mail-reader-subject">{mail.subject}</h2>
      <div className="mail-reader-from">
        <Avatar name={mail.senderName} />
        <div>
          <strong>{mail.senderName}</strong>
          <span className="muted small">받는 사람: {mail.receivers}</span>
        </div>
        <span className="muted small mail-reader-time">{fmtDateTime(mail.sentAt)}</span>
      </div>
      <div className="mail-reader-content">{mail.content}</div>
      <div className="mail-reader-attach">
        <AttachmentList refType="MAIL" refId={id} />
      </div>
      {remove.error && <p className="error">{remove.error.message}</p>}
    </article>
  )
}
