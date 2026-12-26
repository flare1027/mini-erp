import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { useIsAdmin } from '../../entities/auth/api'
import {
  BOARD_NAMES,
  isBoardCode,
  usePost,
  useSavePost,
  type BoardCode,
  type PostDetail,
} from '../../entities/board/api'

export function PostFormPage() {
  const { boardCode, postId } = useParams()
  if (!isBoardCode(boardCode)) return <Navigate to="/board/NOTICE" replace />
  return postId ? <EditLoader board={boardCode} id={Number(postId)} /> : <PostForm board={boardCode} />
}

function EditLoader({ board, id }: { board: BoardCode; id: number }) {
  const { data, error, isPending } = usePost(board, id)
  if (isPending) return <p>불러오는 중…</p>
  if (error) return <p className="error">{error.message}</p>
  return <PostForm board={board} post={data} />
}

function PostForm({ board, post }: { board: BoardCode; post?: PostDetail }) {
  const navigate = useNavigate()
  const isAdmin = useIsAdmin()
  const save = useSavePost(board)
  const [title, setTitle] = useState(post?.title ?? '')
  const [content, setContent] = useState(post?.content ?? '')
  const [pinned, setPinned] = useState(post?.pinnedYn === 'Y')

  return (
    <section>
      <h1>
        {BOARD_NAMES[board]} {post ? '글 수정' : '글쓰기'}
      </h1>
      <form
        className="form panel"
        onSubmit={(e) => {
          e.preventDefault()
          save.mutate(
            { id: post?.postId, body: { title, content, pinned } },
            { onSuccess: (id) => navigate(`/board/${board}/${id}`, { replace: true }) },
          )
        }}
      >
        <label>
          제목
          <input value={title} maxLength={200} required onChange={(e) => setTitle(e.target.value)} />
        </label>
        {isAdmin && (
          <label className="checkbox">
            <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} /> 상단 고정
          </label>
        )}
        <label>
          내용
          <textarea rows={14} value={content} required onChange={(e) => setContent(e.target.value)} />
        </label>
        {save.error && <p className="error">{save.error.message}</p>}
        <div className="form-actions">
          <button type="button" onClick={() => navigate(-1)}>
            취소
          </button>
          <button type="submit" className="btn-primary" disabled={save.isPending}>
            저장
          </button>
        </div>
      </form>
    </section>
  )
}
