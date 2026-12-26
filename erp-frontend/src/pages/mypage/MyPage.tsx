import { useState } from 'react'
import { useChangePassword, useMyActivity, useMyProfile, useUpdateProfile, type MyProfile } from '../../entities/mypage/api'
import { fmtDate, fmtDateTime } from '../../shared/lib/format'
import { Icon, type IconName } from '../../shared/ui/Icon'

function ProfileForm({ profile }: { profile: MyProfile }) {
  const update = useUpdateProfile()
  const [form, setForm] = useState({ userName: profile.userName, email: profile.email ?? '', phone: profile.phone ?? '' })
  const [saved, setSaved] = useState(false)
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault()
        setSaved(false)
        update.mutate(form, { onSuccess: () => setSaved(true) })
      }}
    >
      <label>
        이름
        <input value={form.userName} maxLength={50} required onChange={(e) => setForm({ ...form, userName: e.target.value })} />
      </label>
      <label>
        이메일
        <input type="email" value={form.email} maxLength={100} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </label>
      <label>
        연락처
        <input value={form.phone} maxLength={20} placeholder="010-0000-0000" onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      </label>
      {update.error && <p className="error">{update.error.message}</p>}
      {saved && <p className="success small">저장했습니다.</p>}
      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={update.isPending}>
          정보 저장
        </button>
      </div>
    </form>
  )
}

function PasswordForm() {
  const change = useChangePassword()
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [done, setDone] = useState(false)
  const mismatch = form.confirm !== '' && form.newPassword !== form.confirm
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault()
        setDone(false)
        change.mutate(
          { currentPassword: form.currentPassword, newPassword: form.newPassword },
          {
            onSuccess: () => {
              setDone(true)
              setForm({ currentPassword: '', newPassword: '', confirm: '' })
            },
          },
        )
      }}
    >
      <label>
        현재 비밀번호
        <input type="password" autoComplete="current-password" value={form.currentPassword} required onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} />
      </label>
      <label>
        새 비밀번호 <span className="muted small">(8자 이상)</span>
        <input type="password" autoComplete="new-password" minLength={8} maxLength={64} value={form.newPassword} required onChange={(e) => setForm({ ...form, newPassword: e.target.value })} />
      </label>
      <label>
        새 비밀번호 확인
        <input type="password" autoComplete="new-password" value={form.confirm} required onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
      </label>
      {mismatch && <p className="error small">새 비밀번호가 서로 다릅니다.</p>}
      {change.error && <p className="error">{change.error.message}</p>}
      {done && <p className="success small">비밀번호를 바꿨습니다.</p>}
      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={change.isPending || mismatch}>
          비밀번호 변경
        </button>
      </div>
    </form>
  )
}

export function MyPage() {
  const { data: profile, error } = useMyProfile()
  const { data: act } = useMyActivity()

  const tiles: [IconName, string, string | number][] = act
    ? [
        ['clock', '이번 달 출근', `${act.attendanceDaysThisMonth}일`],
        ['sun', '올해 사용 연차', `${act.leaveDaysUsed}일`],
        ['approval', '결재 대기 지출', `${act.expenseRequested}건`],
        ['project', '남은 할 일', `${act.openTodos}개`],
        ['calendar', '예정된 회의', `${act.upcomingReservations}건`],
        ['board', '작성한 글', `${act.postCount}개`],
        ['send', '보낸 메일', `${act.mailSent}통`],
        ['mail', '받은 메일', `${act.mailReceived}통`],
      ]
    : []

  return (
    <section>
      <h1>내 정보</h1>
      {error && <p className="error">{error.message}</p>}
      {profile && (
        <>
          <div className="profile-hero">
            <span className="avatar xl">{profile.userName.slice(0, 1)}</span>
            <div>
              <h2>
                {profile.userName} <span>{profile.positionName}</span>
              </h2>
              <p>
                {profile.parentDeptName && `${profile.parentDeptName} · `}
                {profile.deptName ?? '부서 미배정'}
              </p>
              <p className="small">
                사번 {profile.userId} · 입사 {fmtDate(profile.hireDate)} · 최근 로그인 {fmtDateTime(profile.lastLoginAt)}
              </p>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <strong>나의 활동</strong>
              {act && act.lateDaysThisMonth > 0 && <span className="pill pill-peach">이번 달 지각 {act.lateDaysThisMonth}회</span>}
            </div>
            <div className="activity-grid">
              {tiles.map(([icon, label, value]) => (
                <div key={label} className="activity-tile">
                  <span className="kpi-icon">
                    <Icon name={icon} size={15} />
                  </span>
                  <span className="muted small">{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="two-col">
            <div className="panel">
              <div className="panel-header">
                <strong>내 정보 수정</strong>
              </div>
              <ProfileForm key={profile.userName + profile.email + profile.phone} profile={profile} />
            </div>
            <div className="panel">
              <div className="panel-header">
                <strong>비밀번호 변경</strong>
              </div>
              <PasswordForm />
            </div>
          </div>
        </>
      )}
    </section>
  )
}
