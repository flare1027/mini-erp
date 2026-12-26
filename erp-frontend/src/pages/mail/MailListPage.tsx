import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useMails, type MailBox } from '../../entities/mail/api'
import { fmtDateTime } from '../../shared/lib/format'
import { Pagination } from '../../shared/ui/Pagination'

export function MailListPage({ box }: { box: MailBox }) {
  const navigate = useNavigate()
  const [input, setInput] = useState('')
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)
  const { data, error, isPending } = useMails(box, keyword, page)
  const inbox = box === 'inbox'

  return (
    <section>
      <div className="page-header">
        <h1>{inbox ? '받은 메일함' : '보낸 메일함'}</h1>
        <Link to="/mail/write" className="btn-primary">
          ✎ 메일 쓰기
        </Link>
      </div>
      <form
        className="search-bar"
        onSubmit={(e) => {
          e.preventDefault()
          setKeyword(input.trim())
          setPage(1)
        }}
      >
        <input placeholder="제목 검색" value={input} onChange={(e) => setInput(e.target.value)} />
        <button type="submit">검색</button>
      </form>

      {isPending && <p>불러오는 중…</p>}
      {error && <p className="error">{error.message}</p>}
      {data && (
        <>
          <table className="grid clickable">
            <thead>
              <tr>
                <th style={{ width: 160 }}>{inbox ? '보낸 사람' : '받는 사람'}</th>
                <th>제목</th>
                <th style={{ width: 160 }}>{inbox ? '받은 시각' : '보낸 시각'}</th>
              </tr>
            </thead>
            <tbody>
              {data.content.length === 0 && (
                <tr>
                  <td colSpan={3} className="empty">
                    메일이 없습니다.
                  </td>
                </tr>
              )}
              {data.content.map((m) => (
                <tr
                  key={m.mailId}
                  className={inbox && !m.readAt ? 'unread' : ''}
                  onClick={() => navigate(`/mail/${m.mailId}`)}
                >
                  <td>{inbox ? m.senderName : m.receivers}</td>
                  <td>
                    {inbox && !m.readAt && <span className="dot" aria-label="안 읽음" />}
                    {m.subject}
                  </td>
                  <td>{fmtDateTime(m.sentAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
    </section>
  )
}
