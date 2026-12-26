import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useIsAdmin } from '../../entities/auth/api'
import { BOARD_NAMES, isBoardCode, usePosts, type BoardCode } from '../../entities/board/api'
import { SecurityBadge } from '../../entities/board/ui/SecurityBadge'
import { fmtDate } from '../../shared/lib/format'
import { Pagination } from '../../shared/ui/Pagination'

export function PostListPage() {
  const { boardCode } = useParams()
  if (!isBoardCode(boardCode)) return <Navigate to="/board/NOTICE" replace />
  // 게시판을 옮기면 검색어·페이지를 초기화하려고 key로 다시 마운트한다.
  return <PostList key={boardCode} board={boardCode} />
}

function PostList({ board }: { board: BoardCode }) {
  const navigate = useNavigate()
  const isAdmin = useIsAdmin()
  const [input, setInput] = useState('')
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)
  const { data, error, isPending } = usePosts(board, keyword, page)
  const canWrite = board === 'FREE' || isAdmin

  return (
    <section>
      <div className="page-header">
        <h1>{BOARD_NAMES[board]}</h1>
        {canWrite && (
          <Link to={`/board/${board}/new`} className="btn-primary">
            ✎ 글쓰기
          </Link>
        )}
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
                <th style={{ width: 70 }}>번호</th>
                <th>제목</th>
                <th style={{ width: 120 }}>작성자</th>
                <th style={{ width: 110 }}>작성일</th>
                <th style={{ width: 70 }}>조회</th>
              </tr>
            </thead>
            <tbody>
              {data.content.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty">
                    게시글이 없습니다.
                  </td>
                </tr>
              )}
              {data.content.map((p) => (
                <tr
                  key={p.postId}
                  className={p.pinnedYn === 'Y' ? 'pinned' : ''}
                  onClick={() => navigate(`/board/${board}/${p.postId}`)}
                >
                  <td>{p.pinnedYn === 'Y' ? <span className="chip chip-company">공지</span> : p.postId}</td>
                  <td>
                    <SecurityBadge level={p.securityLevel} name={p.securityLevelName} /> {p.title}
                  </td>
                  <td>{p.writerName}</td>
                  <td>{fmtDate(p.createdAt)}</td>
                  <td>{p.viewCount}</td>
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
