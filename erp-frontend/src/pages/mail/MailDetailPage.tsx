import { Navigate, useParams } from 'react-router'
import { useMe } from '../../entities/auth/api'
import { useMail } from '../../entities/mail/api'

/** 알림 등에서 오는 /mail/:id 링크를 해당 메일함의 읽기 창으로 보낸다. */
export function MailDetailPage() {
  const id = Number(useParams().mailId)
  const { data: me } = useMe()
  const { data: mail, error } = useMail(id)

  if (error) return <p className="error">{error.message}</p>
  if (!mail || !me) return <p>불러오는 중…</p>
  return <Navigate replace to={`/mail/${mail.senderId === me.userId ? 'sent' : 'inbox'}/${id}`} />
}
