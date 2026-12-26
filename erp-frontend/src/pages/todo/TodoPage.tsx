import { useState } from 'react'
import { useDeleteTodo, useSaveTodo, useTodos, useToggleTodo, type Priority, type Todo, type TodoInput } from '../../entities/todo/api'
import { addDays, todayString } from '../../shared/lib/calendar'
import { DatePicker } from '../../shared/ui/DatePicker'
import { Modal } from '../../shared/ui/Modal'

const PRIORITY: Record<Priority, [string, string]> = {
  HIGH: ['중요', 'pill-peach'],
  NORMAL: ['보통', 'pill-blue'],
  LOW: ['낮음', 'pill-green'],
}
const FILTERS = [
  ['OPEN', '진행 중'],
  ['DONE', '완료'],
  ['ALL', '전체'],
] as const

function groupOf(t: Todo, today: string): string {
  if (t.doneYn === 'Y') return '완료'
  if (!t.dueDate) return '날짜 없음'
  if (t.dueDate < today) return '기한 지남'
  if (t.dueDate === today) return '오늘'
  if (t.dueDate <= addDays(today, 7)) return '이번 주'
  return '나중에'
}
const GROUP_ORDER = ['기한 지남', '오늘', '이번 주', '나중에', '날짜 없음', '완료']

export function TodoPage() {
  const [filter, setFilter] = useState<'OPEN' | 'DONE' | 'ALL'>('OPEN')
  const [form, setForm] = useState<TodoInput>({ title: '', dueDate: todayString(), priority: 'NORMAL' })
  const [editing, setEditing] = useState<(TodoInput & { id: number }) | null>(null)
  const { data: todos = [], isPending, error } = useTodos(filter)
  const save = useSaveTodo()
  const toggle = useToggleTodo()
  const remove = useDeleteTodo()
  const today = todayString()

  const groups = GROUP_ORDER.map((g) => [g, todos.filter((t) => groupOf(t, today) === g)] as const).filter(([, list]) => list.length > 0)
  const openCount = todos.filter((t) => t.doneYn === 'N').length

  return (
    <section>
      <div className="page-header">
        <h1>할 일</h1>
        <div className="segmented">
          {FILTERS.map(([v, label]) => (
            <button key={v} type="button" className={filter === v ? 'active' : ''} onClick={() => setFilter(v)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <form
        className="panel todo-add"
        onSubmit={(e) => {
          e.preventDefault()
          save.mutate({ body: form }, { onSuccess: () => setForm({ ...form, title: '' }) })
        }}
      >
        <input value={form.title} maxLength={200} required placeholder="할 일을 입력하고 Enter" onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <DatePicker value={form.dueDate ?? ''} placeholder="마감일 없음" onChange={(v) => setForm({ ...form, dueDate: v || null })} />
        <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })} aria-label="중요도">
          {Object.entries(PRIORITY).map(([v, [label]]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </select>
        <button type="submit" className="btn-primary" disabled={save.isPending}>
          추가
        </button>
      </form>
      {save.error && <p className="error">{save.error.message}</p>}
      {isPending && <p>불러오는 중…</p>}
      {error && <p className="error">{error.message}</p>}

      {!isPending && todos.length === 0 && (
        <div className="panel">
          <p className="empty">{filter === 'DONE' ? '완료한 일이 없습니다.' : '할 일이 없습니다. 오늘도 수고했어요!'}</p>
        </div>
      )}
      {filter !== 'DONE' && openCount > 0 && <p className="page-sub">남은 일 {openCount}개</p>}

      {groups.map(([group, list]) => (
        <div key={group} className="panel todo-group">
          <div className="panel-header">
            <strong className={group === '기한 지남' ? 'danger' : ''}>{group}</strong>
            <span className="muted small">{list.length}</span>
          </div>
          <ul className="todo-list">
            {list.map((t) => (
              <li key={t.todoId} className={t.doneYn === 'Y' ? 'done' : ''}>
                <button
                  type="button"
                  className={`todo-check ${t.doneYn === 'Y' ? 'checked' : ''}`}
                  onClick={() => toggle.mutate(t.todoId)}
                  aria-label={t.doneYn === 'Y' ? '완료 취소' : '완료'}
                >
                  {t.doneYn === 'Y' ? '✓' : ''}
                </button>
                <button
                  type="button"
                  className="todo-title"
                  onClick={() => setEditing({ id: t.todoId, title: t.title, dueDate: t.dueDate, priority: t.priority })}
                >
                  {t.title}
                </button>
                <span className={`pill ${PRIORITY[t.priority][1]}`}>{PRIORITY[t.priority][0]}</span>
                <span className={`todo-due ${t.doneYn === 'N' && t.dueDate && t.dueDate < today ? 'danger' : ''}`}>
                  {t.dueDate ? t.dueDate.slice(5).replace('-', '/') : ''}
                </span>
                <button type="button" className="btn-text" onClick={() => confirm('삭제할까요?') && remove.mutate(t.todoId)} aria-label="삭제">
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {editing && (
        <Modal title="할 일 수정" onClose={() => setEditing(null)}>
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault()
              const { id, ...body } = editing
              save.mutate({ id, body }, { onSuccess: () => setEditing(null) })
            }}
          >
            <label>
              내용
              <input value={editing.title} maxLength={200} required onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </label>
            <div className="form-row">
              <label>
                마감일
                <DatePicker value={editing.dueDate ?? ''} placeholder="없음" onChange={(v) => setEditing({ ...editing, dueDate: v || null })} />
              </label>
              <label>
                중요도
                <select value={editing.priority} onChange={(e) => setEditing({ ...editing, priority: e.target.value as Priority })}>
                  {Object.entries(PRIORITY).map(([v, [label]]) => (
                    <option key={v} value={v}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="form-actions">
              <button type="button" onClick={() => setEditing(null)}>
                닫기
              </button>
              <button type="submit" className="btn-primary" disabled={save.isPending}>
                저장
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  )
}
