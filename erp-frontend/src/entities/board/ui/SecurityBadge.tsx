import { Icon } from '../../../shared/ui/Icon'
import type { SecurityLevel } from '../api'

/** 일반 등급은 표시하지 않고, 대외비·극비만 자물쇠 배지로 보여 준다. */
export function SecurityBadge({ level, name }: { level: SecurityLevel; name: string | null }) {
  if (level === 'NORMAL') return null
  return (
    <span className={`security-badge ${level.toLowerCase()}`} title={`${name ?? level} 문서`}>
      <Icon name="lock" size={12} />
      {name ?? level}
    </span>
  )
}
