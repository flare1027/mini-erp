import { useState } from 'react'
import { CodeSelect } from '../../entities/code/ui/CodeSelect'
import { useUserOptions } from '../../entities/org/api'
import { useSaveProject, type Project, type ProjectInput } from '../../entities/project/api'
import { toDateString } from '../../shared/lib/format'
import { Modal } from '../../shared/ui/Modal'
import { DatePicker } from '../../shared/ui/DatePicker'

function toInput(p?: Project): ProjectInput {
  const today = toDateString(new Date())
  return {
    projectName: p?.projectName ?? '',
    description: p?.description ?? '',
    startDate: p?.startDate ?? today,
    endDate: p?.endDate ?? today,
    status: p?.status ?? 'PLANNED',
    managerId: p?.managerId ?? '',
  }
}

export function ProjectFormModal({ project, onClose }: { project?: Project; onClose: () => void }) {
  const [form, setForm] = useState(() => toInput(project))
  const { data: users = [] } = useUserOptions()
  const save = useSaveProject()

  return (
    <Modal title={project ? '프로젝트 수정' : '프로젝트 등록'} onClose={onClose}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault()
          save.mutate({ id: project?.projectId, body: form }, { onSuccess: onClose })
        }}
      >
        <label>
          프로젝트명
          <input
            value={form.projectName}
            maxLength={100}
            required
            onChange={(e) => setForm({ ...form, projectName: e.target.value })}
          />
        </label>
        <label>
          설명
          <textarea
            value={form.description}
            maxLength={1000}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>
        <div className="form-row">
          <label>
            시작일
            <DatePicker
              value={form.startDate}
              required
              onChange={(v) => setForm({ ...form, startDate: v, endDate: form.endDate && form.endDate < v ? v : form.endDate })}
            />
          </label>
          <label>
            종료일
            <DatePicker value={form.endDate} min={form.startDate} required onChange={(v) => setForm({ ...form, endDate: v })} />
          </label>
        </div>
        <div className="form-row">
          <label>
            상태
            <CodeSelect groupCode="PROJECT_STATUS" value={form.status} onChange={(v) => setForm({ ...form, status: v })} />
          </label>
          <label>
            매니저
            <select value={form.managerId} required onChange={(e) => setForm({ ...form, managerId: e.target.value })}>
              <option value="">선택</option>
              {users.map((u) => (
                <option key={u.userId} value={u.userId}>
                  {u.userName} ({u.deptName ?? '미배정'})
                </option>
              ))}
            </select>
          </label>
        </div>
        {save.error && <p className="error">{save.error.message}</p>}
        <div className="form-actions">
          <button type="button" onClick={onClose}>
            닫기
          </button>
          <button type="submit" className="btn-primary" disabled={save.isPending || !form.status}>
            저장
          </button>
        </div>
      </form>
    </Modal>
  )
}
