import type { ReactNode } from 'react'
import type { LeaveItem } from '../../entities/leave/api'
import { Modal } from '../../shared/ui/Modal'
import { AttachmentList } from '../../entities/attachment/ui/AttachmentBox'
import { LeaveDocument } from './LeaveDocument'

interface Props {
  leave: LeaveItem
  onClose: () => void
  actions?: ReactNode
}

export function LeaveViewModal({ leave, onClose, actions }: Props) {
  return (
    <Modal title={`휴가 신청서 #${leave.requestId}`} onClose={onClose} wide>
      <LeaveDocument
        applicant={leave}
        values={{
          leaveType: leave.leaveType,
          startDate: leave.startDate,
          endDate: leave.endDate,
          reason: leave.reason ?? '',
          remark: leave.remark ?? '',
        }}
        approval={leave}
        writtenDate={leave.createdAt}
        attachments={<AttachmentList refType="LEAVE" refId={leave.requestId} />}
      />
      <div className="form-actions">
        {actions}
        <button type="button" onClick={onClose}>
          닫기
        </button>
      </div>
    </Modal>
  )
}
