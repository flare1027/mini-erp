import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { useIsAdmin } from '../../entities/auth/api'
import { Icon } from '../../shared/ui/Icon'
import {
  BOARD_NAMES,
  isBoardCode,
  usePost,
  useSavePost,
  type BoardCode,
  type PostDetail,
  SECURITY_LEVELS,
  type SecurityLevel,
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
  const [securityLevel, setSecurityLevel] = useState<SecurityLevel>(post?.securityLevel ?? 'NORMAL')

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
            { id: post?.postId, body: { title, content, pinned, securityLevel } },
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
        <div className="security-field">
          <span>보안 등급</span>
          <div className="segmented security-seg" role="radiogroup" aria-label="보안 등급">
            {SECURITY_LEVELS.map((l) => (
              <button
                key={l.value}
                type="button"
                role="radio"
                aria-checked={securityLevel === l.value}
                className={securityLevel === l.value ? 'active' : ''}
                onClick={() => setSecurityLevel(l.value)}
              >
                {l.value !== 'NORMAL' && <Icon name="lock" size={12} />} {l.label}
                <small>{l.hint}</small>
              </button>
            ))}
          </div>
          <p className="muted small">열람 권한이 없는 직원에게는 글이 목록에서 보이지 않습니다. 내 직급보다 높은 등급은 선택할 수 없습니다.</p>
        </div>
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
