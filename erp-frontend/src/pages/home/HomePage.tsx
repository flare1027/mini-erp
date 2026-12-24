import { useQuery } from '@tanstack/react-query'
import { api } from '../../shared/api/client'

interface Health {
  app: string
  db: string
}

export function HomePage() {
  const { data, error, isPending } = useQuery({
    queryKey: ['health'],
    queryFn: () => api.get<Health>('/health'),
  })

  return (
    <section>
      <h1>대시보드</h1>
      {isPending && <p>서버 상태 확인 중…</p>}
      {error && <p className="error">서버 연결 실패: {error.message}</p>}
      {data && (
        <p>
          API: {data.app} / DB: {data.db}
        </p>
      )}
    </section>
  )
}
