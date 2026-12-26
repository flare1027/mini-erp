import type { ReactNode } from 'react'

// 메일 화면 공통 틀. 폴더 이동은 왼쪽 메뉴바가 맡으므로 여기서는 본문(목록·읽기 창 또는 쓰기 폼)만 배치한다.
export function MailboxShell({ children }: { children: ReactNode }) {
  return <section className="mailbox">{children}</section>
}
