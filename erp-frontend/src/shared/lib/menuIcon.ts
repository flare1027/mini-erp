import type { IconName } from '../ui/Icon'

const MENU_ICONS: [string, IconName][] = [
  ['/approval/inbox', 'inbox'],
  ['/approval/expenses', 'receipt'],
  ['/approval', 'approval'],
  ['/attendance', 'clock'],
  ['/rooms', 'door'],
  ['/todos', 'check'],
  ['/notes', 'chat'],
  ['/mypage', 'user'],
  ['/schedules', 'calendar'],
  ['/mail/sent', 'send'],
  ['/mail/write', 'edit'],
  ['/mail', 'mail'],
  ['/board/NOTICE', 'megaphone'],
  ['/board', 'board'],
  ['/projects', 'project'],
  ['/org/chart', 'org'],
  ['/org', 'users'],
  ['/stats', 'chart'],
  ['/system', 'settings'],
]

export function menuIcon(path: string): IconName {
  return MENU_ICONS.find(([prefix]) => path.startsWith(prefix))?.[1] ?? 'board'
}
