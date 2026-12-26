import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useMe } from '../../entities/auth/api'
import { useUserOptions } from '../../entities/org/api'
import {
  useAddTask,
  useChangeTaskStatus,
  useDeleteTask,
  useProject,
  useTasks,
  type Task,
  type TaskInput,
} from '../../entities/project/api'
import { fmtDate } from '../../shared/lib/format'
import { StatusBadge } from '../../shared/ui/StatusBadge'
import { ProjectFormModal } from './ProjectFormModal'
import { DatePicker } from '../../shared/ui/DatePicker'

const COLUMNS: { status: Task['status']; label: string }[] = [
  { status: 'TODO', label: '할 일' },
  { status: 'DOING', label: '진행 중' },
  { status: 'DONE', label: '완료' },
]
const EMPTY_TASK: TaskInput = { title: '', assigneeId: '', dueDate: null }

export function ProjectDetailPage() {
  const id = Number(useParams().projectId)
  const { data: me } = useMe()
  const { data: project, error, isPending } = useProject(id)
  const { data: tasks = [] } = useTasks(id)
  const { data: users = [] } = useUserOptions()
  const addTask = useAddTask()
  const changeStatus = useChangeTaskStatus()
  const deleteTask = useDeleteTask()
  const [editing, setEditing] = useState(false)
  const [task, setTask] = useState(EMPTY_TASK)

  if (isPending) return <p>불러오는 중…</p>
  if (error) return <p className="error">{error.message}</p>

  const isAdmin = Boolean(me?.roles.includes('ADMIN'))
  const isManager = isAdmin || me?.userId === project.managerId
  const canMove = (t: Task) => isManager || t.assigneeId === me?.userId
  const actionError = addTask.error ?? changeStatus.error ?? deleteTask.error

  return (
    <section>
      <p className="small">
        <Link to="/projects">← 프로젝트 목록</Link>
      </p>
      <div className="page-header">
        <h1>
          {project.projectName} <StatusBadge code={project.status} label={project.statusName} />
        </h1>
        {isManager && (
          <button type="button" className="btn" onClick={() => setEditing(true)}>
            수정
          </button>
        )}
      </div>
      <div className="panel">
        <dl className="meta">
          <dt>매니저</dt>
          <dd>{project.managerName}</dd>
          <dt>기간</dt>
          <dd>
            {fmtDate(project.startDate)} ~ {fmtDate(project.endDate)}
          </dd>
          <dt>진척도</dt>
          <dd>
            {project.doneCount}/{project.taskCount} 완료
          </dd>
        </dl>
        {project.description && <p>{project.description}</p>}
      </div>

      {isManager && (
        <form
          className="search-bar"
          onSubmit={(e) => {
            e.preventDefault()
            addTask.mutate({ projectId: id, body: task }, { onSuccess: () => setTask(EMPTY_TASK) })
          }}
        >
          <input
            placeholder="새 업무 제목"
            value={task.title}
            maxLength={200}
            required
            style={{ flex: 1 }}
            onChange={(e) => setTask({ ...task, title: e.target.value })}
          />
          <select value={task.assigneeId} onChange={(e) => setTask({ ...task, assigneeId: e.target.value })}>
            <option value="">담당자 없음</option>
            {users.map((u) => (
              <option key={u.userId} value={u.userId}>
                {u.userName}
              </option>
            ))}
          </select>
          <DatePicker
            value={task.dueDate ?? ''}
            placeholder="마감일"
            onChange={(v) => setTask({ ...task, dueDate: v || null })}
          />
          <button type="submit" disabled={addTask.isPending}>
            업무 추가
          </button>
        </form>
      )}
      {actionError && <p className="error">{actionError.message}</p>}

      <div className="kanban">
        {COLUMNS.map((col) => {
          const items = tasks.filter((t) => t.status === col.status)
          return (
            <div key={col.status} className="kanban-col">
              <div className="kanban-title">
                {col.label} <span className="muted">{items.length}</span>
              </div>
              {items.map((t) => (
                <div key={t.taskId} className="kanban-card">
                  <div>{t.title}</div>
                  <div className="muted small">
                    {t.assigneeName ?? '담당자 없음'} · 마감 {fmtDate(t.dueDate)}
                  </div>
                  <div className="kanban-actions">
                    {canMove(t) &&
                      COLUMNS.filter((c) => c.status !== t.status).map((c) => (
                        <button
                          key={c.status}
                          type="button"
                          className="btn-sm"
                          disabled={changeStatus.isPending}
                          onClick={() => changeStatus.mutate({ taskId: t.taskId, status: c.status })}
                        >
                          → {c.label}
                        </button>
                      ))}
                    {isManager && (
                      <button
                        type="button"
                        className="btn-sm btn-text danger"
                        onClick={() => confirm('업무를 삭제할까요?') && deleteTask.mutate(t.taskId)}
                      >
                        삭제
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        })}
      </div>
      {editing && <ProjectFormModal project={project} onClose={() => setEditing(false)} />}
    </section>
  )
}
