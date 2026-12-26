import { useState } from 'react'
import { useDeleteNote, useNotes, useReadNote, useSendNote, type Note } from '../../entities/note/api'
import { UserPicker } from '../../entities/org/ui/UserPicker'
import { fmtDateTime } from '../../shared/lib/format'
import { Modal } from '../../shared/ui/Modal'
import { Pagination } from '../../shared/ui/Pagination'

export function NotePage() {
  const [box, setBox] = useState<'inbox' | 'sent'>('inbox')
  const [page, setPage] = useState(1)
  const [writing, setWriting] = useState<{ receiverIds: string[]; content: string } | null>(null)
  const [opened, setOpened] = useState<Note | null>(null)
  const { data, isPending, error } = useNotes(box, page)
  const send = useSendNote()
  const read = useReadNote()
  const remove = useDeleteNote()

  function open(n: Note) {
    setOpened(n)
    if (box === 'inbox' && !n.readAt) read.mutate(n.noteId)
  }

  return (
    <section>
      <div className="page-header">
        <h1>쪽지함</h1>
        <div className="actions">
          <div className="segmented">
            {(['inbox', 'sent'] as const).map((b) => (
              <button
                key={b}
                type="button"
                className={box === b ? 'active' : ''}
                onClick={() => {
                  setBox(b)
                  setPage(1)
                }}
              >
                {b === 'inbox' ? '받은 쪽지' : '보낸 쪽지'}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              send.reset()
              setWriting({ receiverIds: [], content: '' })
            }}
          >
            + 쪽지 보내기
          </button>
        </div>
      </div>

      {isPending && <p>불러오는 중…</p>}
      {error && <p className="error">{error.message}</p>}
      {data && (
        <>
          <div className="note-list">
            {data.content.length === 0 && (
              <div className="panel">
                <p className="empty">쪽지가 없습니다.</p>
              </div>
            )}
            {data.content.map((n) => {
              const who = box === 'inbox' ? n.senderName : n.receiverName
              const unread = box === 'inbox' && !n.readAt
              return (
                <button key={n.noteId} type="button" className={`note-card ${unread ? 'unread' : ''}`} onClick={() => open(n)}>
                  <span className="avatar sm">{who.slice(0, 1)}</span>
                  <span className="note-body">
                    <span className="note-top">
                      <strong>
                        {box === 'inbox' ? '' : '받는 사람 · '}
                        {who}
                      </strong>
                      <span className="muted small">{fmtDateTime(n.createdAt)}</span>
                    </span>
                    <span className="note-preview">{n.content}</span>
                  </span>
                  {unread && <span className="dot" />}
                  {box === 'sent' && <span className={`badge ${n.readAt ? 'badge-ok' : 'badge-mute'}`}>{n.readAt ? '읽음' : '안 읽음'}</span>}
                </button>
              )
            })}
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}

      {opened && (
        <Modal title={box === 'inbox' ? `${opened.senderName}님의 쪽지` : `${opened.receiverName}님에게 보낸 쪽지`} onClose={() => setOpened(null)}>
          <p className="muted small">{fmtDateTime(opened.createdAt)}</p>
          <div className="content-body note-content">{opened.content}</div>
          <div className="form-actions">
            <button
              type="button"
              className="btn-danger left"
              onClick={() => confirm('삭제할까요? 상대방 쪽지함에서는 지워지지 않습니다.') && remove.mutate(opened.noteId, { onSuccess: () => setOpened(null) })}
            >
              삭제
            </button>
            {box === 'inbox' && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setWriting({ receiverIds: [opened.senderId], content: '' })
                  setOpened(null)
                }}
              >
                답장
              </button>
            )}
            <button type="button" onClick={() => setOpened(null)}>
              닫기
            </button>
          </div>
        </Modal>
      )}

      {writing && (
        <Modal title="쪽지 보내기" onClose={() => setWriting(null)}>
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault()
              send.mutate(writing, {
                onSuccess: () => {
                  setWriting(null)
                  setBox('sent')
                },
              })
            }}
          >
            <UserPicker value={writing.receiverIds} onChange={(ids) => setWriting({ ...writing, receiverIds: ids })} />
            <label>
              내용 <span className="muted small">{writing.content.length}/1000</span>
              <textarea rows={6} value={writing.content} maxLength={1000} required onChange={(e) => setWriting({ ...writing, content: e.target.value })} />
            </label>
            {send.error && <p className="error">{send.error.message}</p>}
            <div className="form-actions">
              <button type="button" onClick={() => setWriting(null)}>
                닫기
              </button>
              <button type="submit" className="btn-primary" disabled={send.isPending || writing.receiverIds.length === 0}>
                보내기
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  )
}
