import { Link, useNavigate, useParams } from 'react-router'
import { useMe } from '../../entities/auth/api'
import { useDeleteMail, useMail } from '../../entities/mail/api'
import { fmtDateTime } from '../../shared/lib/format'

export function MailDetailPage() {
  const id = Number(useParams().mailId)
  const navigate = useNavigate()
  const { data: me } = useMe()
  const { data: mail, error, isPending } = useMail(id)
  const remove = useDeleteMail()

  if (isPending) return <p>불러오는 중…</p>
  if (error) return <p className="error">{error.message}</p>

  const mine = mail.senderId === me?.userId

  return (
    <section>
      <div className="page-header">
        <h1>{mail.subject}</h1>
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
              confirm('내 메일함에서 삭제할까요?') &&
              remove.mutate(id, { onSuccess: () => navigate(mine ? '/mail/sent' : '/mail/inbox') })
            }
          >
            삭제
          </button>
          <button type="button" onClick={() => navigate(-1)}>
            목록
          </button>
        </div>
      </div>
      <div className="panel">
        <dl className="meta">
          <dt>보낸 사람</dt>
          <dd>{mail.senderName}</dd>
          <dt>받는 사람</dt>
          <dd>{mail.receivers}</dd>
          <dt>보낸 시각</dt>
          <dd>{fmtDateTime(mail.sentAt)}</dd>
        </dl>
        <div className="content-body">{mail.content}</div>
      </div>
      {remove.error && <p className="error">{remove.error.message}</p>}
    </section>
  )
}
