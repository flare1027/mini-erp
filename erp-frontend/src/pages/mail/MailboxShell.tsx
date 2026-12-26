import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router'
import { useMails, useUnreadCount } from '../../entities/mail/api'
import { Icon } from '../../shared/ui/Icon'

// 메일 화면 공통 틀: 왼쪽 폴더 열 + 오른쪽 본문(목록·읽기 창 또는 쓰기 폼).
export function MailboxShell({ children }: { children: ReactNode }) {
  const { data: unread } = useUnreadCount()
  const { data: inbox } = useMails('inbox', '', 1)
  const { data: sent } = useMails('sent', '', 1)

  return (
    <section className="mailbox">
      <aside className="mailbox-folders panel">
        <Link to="/mail/write" className="btn-primary mail-compose">
          <Icon name="edit" size={16} />
          메일 쓰기
        </Link>
        <nav>
          <NavLink to="/mail/inbox">
            <Icon name="inbox" size={17} />
            <span>받은 메일함</span>
            {unread ? <b className="folder-badge">{unread}</b> : <em>{inbox?.totalElements ?? ''}</em>}
          </NavLink>
          <NavLink to="/mail/sent">
            <Icon name="send" size={17} />
            <span>보낸 메일함</span>
            <em>{sent?.totalElements ?? ''}</em>
          </NavLink>
        </nav>
        {unread ? <p className="muted small folder-note">안 읽은 메일 {unread}통</p> : null}
      </aside>
      {children}
    </section>
  )
}
