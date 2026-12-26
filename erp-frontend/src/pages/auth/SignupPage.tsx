import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { signup, type SignupInput } from '../../entities/auth/api'

const EMPTY: SignupInput = { userId: '', password: '', userName: '', email: '' }

export function SignupPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  const set = (key: keyof SignupInput) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (form.password !== confirm) {
      setError('비밀번호 확인이 일치하지 않습니다.')
      return
    }
    setPending(true)
    setError('')
    try {
      await signup({ ...form, userId: form.userId.trim() })
      alert('가입되었습니다. 로그인해 주세요.')
      navigate('/login')
    } catch (err) {
      setError(err instanceof Error ? err.message : '가입에 실패했습니다.')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={onSubmit}>
        <h1>회원가입</h1>
        <label>
          아이디 <span className="muted small">(영문·숫자·_ 4~30자)</span>
          <input value={form.userId} onChange={set('userId')} pattern="[A-Za-z0-9_]{4,30}" required />
        </label>
        <label>
          이름
          <input value={form.userName} onChange={set('userName')} maxLength={50} required />
        </label>
        <label>
          이메일
          <input type="email" value={form.email} onChange={set('email')} maxLength={100} />
        </label>
        <label>
          비밀번호 <span className="muted small">(8자 이상)</span>
          <input type="password" value={form.password} onChange={set('password')} minLength={8} maxLength={64} required />
        </label>
        <label>
          비밀번호 확인
          <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn-primary" disabled={pending}>
          가입하기
        </button>
        <p className="muted small">
          이미 계정이 있나요? <Link to="/login">로그인</Link>
        </p>
      </form>
    </div>
  )
}
