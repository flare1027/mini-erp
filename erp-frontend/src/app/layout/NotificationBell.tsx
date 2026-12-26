import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import {
  useNotifications,
  useReadAllNotifications,
  useReadNotification,
  useUnreadNotifications,
  type Notification,
} from '../../entities/notification/api'
import { Icon, type IconName } from '../../shared/ui/Icon'
import { Popover } from '../../shared/ui/DatePicker'

const TYPE_ICON: Record<Notification['notiType'], IconName> = {
  APPROVAL: 'approval',
  MAIL: 'mail',
  NOTE: 'chat',
  SCHEDULE: 'calendar',
}

function ago(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000
  if (diff < 60) return '방금'
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`
  return iso.slice(5, 10).replace('-', '/')
}

export function NotificationBell() {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)
  const navigate = useNavigate()
  const { data: unread = 0 } = useUnreadNotifications()
  const { data: list = [], isPending } = useNotifications(open)
  const read = useReadNotification()
  const readAll = useReadAllNotifications()

  return (
    <>
      <button ref={anchor} type="button" className="icon-btn" title="알림" onClick={() => setOpen(!open)}>
        <Icon name="bell" size={17} />
        {unread > 0 && <span className="count-dot">{unread > 99 ? '99+' : unread}</span>}
      </button>
      <Popover anchor={anchor} open={open} onClose={() => setOpen(false)}>
        <div className="noti-pop">
          <div className="noti-head">
            <strong>알림</strong>
            {unread > 0 && (
              <button type="button" className="btn-text" onClick={() => readAll.mutate()}>
                모두 읽음
              </button>
            )}
          </div>
          {isPending && <p className="muted small">불러오는 중…</p>}
          {!isPending && list.length === 0 && <p className="empty">새 알림이 없습니다.</p>}
          <ul className="noti-list">
            {list.map((n) => (
              <li key={n.notiId}>
                <button
                  type="button"
                  className={n.readYn === 'N' ? 'unread' : ''}
                  onClick={() => {
                    if (n.readYn === 'N') read.mutate(n.notiId)
                    setOpen(false)
                    if (n.link) navigate(n.link)
                  }}
                >
                  <span className={`noti-icon ${n.notiType.toLowerCase()}`}>
                    <Icon name={TYPE_ICON[n.notiType] ?? 'bell'} size={15} />
                  </span>
                  <span className="noti-text">
                    <span>{n.message}</span>
                    <span className="muted small">{ago(n.createdAt)}</span>
                  </span>
                  {n.readYn === 'N' && <span className="dot" />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </Popover>
    </>
  )
}
