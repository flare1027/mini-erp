import { useRef, useState } from 'react'
import { Icon } from '../../../shared/ui/Icon'
import {
  ACCEPT,
  MAX_ATTACHMENTS,
  MAX_FILE_BYTES,
  downloadAttachment,
  fileSizeText,
  useAttachments,
  useUploadAttachment,
  type AttachmentItem,
  type AttachmentRef,
} from '../api'

interface EditProps {
  files: AttachmentItem[]
  onChange: (files: AttachmentItem[]) => void
}

/** 작성용: 고르는 즉시 업로드하고, 문서를 저장할 때 id 목록만 함께 보낸다. */
export function AttachmentBox({ files, onChange }: EditProps) {
  const input = useRef<HTMLInputElement>(null)
  const upload = useUploadAttachment()
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  async function add(list: FileList | null) {
    if (!list?.length) return
    setError(null)
    let next = files
    for (const file of Array.from(list)) {
      if (next.length >= MAX_ATTACHMENTS) {
        setError(`첨부파일은 ${MAX_ATTACHMENTS}개까지 올릴 수 있습니다.`)
        break
      }
      if (file.size > MAX_FILE_BYTES) {
        setError(`${file.name}: 파일은 10MB까지 올릴 수 있습니다.`)
        continue
      }
      try {
        const item = await upload.mutateAsync(file)
        next = [...next, item]
        onChange(next)
      } catch (e) {
        setError(e instanceof Error ? e.message : '업로드에 실패했습니다.')
      }
    }
    if (input.current) input.current.value = ''
  }

  return (
    <div className="attach-box">
      <div
        className={`attach-drop${dragging ? ' dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          void add(e.dataTransfer.files)
        }}
      >
        <Icon name="paperclip" size={16} />
        <span>
          파일을 끌어다 놓거나{' '}
          <button type="button" className="link-btn" onClick={() => input.current?.click()} disabled={upload.isPending}>
            파일 선택
          </button>
        </span>
        <span className="muted small">
          {upload.isPending ? '올리는 중…' : `PDF·이미지·한글·오피스 · 개당 10MB · 최대 ${MAX_ATTACHMENTS}개`}
        </span>
        <input ref={input} type="file" multiple accept={ACCEPT} hidden onChange={(e) => void add(e.target.files)} />
      </div>
      {files.length > 0 && (
        <ul className="attach-list">
          {files.map((f) => (
            <li key={f.attachmentId}>
              <Icon name="paperclip" size={14} />
              <span className="attach-name">{f.originalName}</span>
              <span className="muted small">{fileSizeText(f.fileSize)}</span>
              <button
                type="button"
                className="attach-remove"
                aria-label={`${f.originalName} 빼기`}
                onClick={() => onChange(files.filter((x) => x.attachmentId !== f.attachmentId))}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="error small">{error}</p>}
    </div>
  )
}

/** 조회용: 문서에 연결된 파일 목록과 내려받기. */
export function AttachmentList({ refType, refId }: { refType: AttachmentRef; refId: number }) {
  const { data, error } = useAttachments(refType, refId)
  const [downloadError, setDownloadError] = useState<string | null>(null)
  if (error) return <p className="error small">{error.message}</p>
  if (!data) return null
  if (data.length === 0) return <p className="muted small attach-empty">첨부파일 없음</p>
  return (
    <div className="attach-box">
      <ul className="attach-list">
        {data.map((f) => (
          <li key={f.attachmentId}>
            <Icon name="paperclip" size={14} />
            <button
              type="button"
              className="link-btn attach-name"
              onClick={() => downloadAttachment(f).catch((e: Error) => setDownloadError(e.message))}
            >
              {f.originalName}
            </button>
            <span className="muted small">{fileSizeText(f.fileSize)}</span>
          </li>
        ))}
      </ul>
      {downloadError && <p className="error small">{downloadError}</p>}
    </div>
  )
}
