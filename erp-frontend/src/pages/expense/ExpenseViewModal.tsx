import type { ReactNode } from 'react'
import { useExpenseDetail } from '../../entities/expense/api'
import { Modal } from '../../shared/ui/Modal'
import { AttachmentList } from '../../entities/attachment/ui/AttachmentBox'
import { ExpenseDocument } from './ExpenseDocument'

export function ExpenseViewModal({ id, onClose, actions }: { id: number; onClose: () => void; actions?: ReactNode }) {
  const { data, error, isPending } = useExpenseDetail(id)
  return (
    <Modal title={`지출결의서 #${id}`} onClose={onClose} wide>
      {isPending && <p>불러오는 중…</p>}
      {error && <p className="error">{error.message}</p>}
      {data && (
        <ExpenseDocument
          header={data.header}
          items={data.items}
          attachments={<AttachmentList refType="EXPENSE" refId={id} />}
        />
      )}
      <div className="form-actions">
        {data?.header.status === 'REQUESTED' && actions}
        <button type="button" onClick={onClose}>
          닫기
        </button>
      </div>
    </Modal>
  )
}
