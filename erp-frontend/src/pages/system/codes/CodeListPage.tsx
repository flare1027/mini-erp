import { useState } from 'react'
import { useCodes } from '../../../entities/code/api'

// 0주차 13일차에 공통 그리드·검색폼 컴포넌트로 다시 만든다.
export function CodeListPage() {
  const [groupCode, setGroupCode] = useState('USE_YN')
  const [input, setInput] = useState(groupCode)
  const { data, error, isPending } = useCodes(groupCode)

  return (
    <section>
      <h1>공통코드</h1>
      <form
        className="search-bar"
        onSubmit={(e) => {
          e.preventDefault()
          setGroupCode(input.trim().toUpperCase())
        }}
      >
        <label>
          그룹코드 <input value={input} onChange={(e) => setInput(e.target.value)} />
        </label>
        <button type="submit">조회</button>
      </form>

      {isPending && <p>불러오는 중…</p>}
      {error && <p className="error">{error.message}</p>}
      {data && (
        <table className="grid">
          <thead>
            <tr>
              <th>코드</th>
              <th>코드명</th>
              <th>정렬</th>
            </tr>
          </thead>
          <tbody>
            {data.map((c) => (
              <tr key={c.code}>
                <td>{c.code}</td>
                <td>{c.codeName}</td>
                <td>{c.sortOrder}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
