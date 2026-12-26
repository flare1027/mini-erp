import { SecurityBadge } from '../../entities/board/ui/SecurityBadge'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useMe } from '../../entities/auth/api'
import { BOARD_NAMES, isBoardCode, useDeletePost, usePost, type BoardCode } from '../../entities/board/api'
import { fmtDateTime } from '../../shared/lib/format'

export function PostDetailPage() {
  const { boardCode, postId } = useParams()
  if (!isBoardCode(boardCode)) return <Navigate to="/board/NOTICE" replace />
  return <PostDetail board={boardCode} id={Number(postId)} />
}

function PostDetail({ board, id }: { board: BoardCode; id: number }) {
  const navigate = useNavigate()
  const { data: me } = useMe()
  const { data: post, error, isPending } = usePost(board, id)
  const remove = useDeletePost(board)

  if (isPending) return <p>불러오는 중…</p>
  if (error) return <p className="error">{error.message}</p>

  const canEdit = me && (me.userId === post.writerId || me.roles.includes('ADMIN'))

  return (
    <section>
      <p className="muted small">{BOARD_NAMES[board]}</p>
      <div className="page-header">
        <h1>
          {post.pinnedYn === 'Y' && <span className="chip chip-company">공지</span>}{' '}
          <SecurityBadge level={post.securityLevel} name={post.securityLevelName} /> {post.title}
        </h1>
        <div className="actions">
          {canEdit && (
            <>
              <Link className="btn" to={`/board/${board}/${id}/edit`}>
                수정
              </Link>
              <button
                type="button"
                className="btn-danger"
                disabled={remove.isPending}
                onClick={() =>
                  confirm('게시글을 삭제할까요?') && remove.mutate(id, { onSuccess: () => navigate(`/board/${board}`) })
                }
              >
                삭제
              </button>
            </>
          )}
          <Link className="btn" to={`/board/${board}`}>
            목록
          </Link>
        </div>
      </div>
      <div className="panel">
        <dl className="meta">
          <dt>작성자</dt>
          <dd>{post.writerName}</dd>
          <dt>보안 등급</dt>
          <dd>{post.securityLevelName ?? '일반'}</dd>
          <dt>작성일</dt>
          <dd>
            {fmtDateTime(post.createdAt)}
            {post.updatedAt && <span className="muted small"> (수정 {fmtDateTime(post.updatedAt)})</span>}
          </dd>
          <dt>조회</dt>
          <dd>{post.viewCount + 1}</dd>
        </dl>
        <div className="content-body">{post.content}</div>
      </div>
      {remove.error && <p className="error">{remove.error.message}</p>}
    </section>
  )
}
