import { Priority } from '@/types'
import clsx from 'clsx'

const CONFIG: Record<Priority, { label: string; color: string; dot: string }> = {
  urgent: { label: 'Urgent', color: 'text-red-500', dot: 'bg-red-500' },
  high:   { label: 'High',   color: 'text-orange-500', dot: 'bg-orange-500' },
  medium: { label: 'Medium', color: 'text-yellow-500', dot: 'bg-yellow-500' },
  low:    { label: 'Low',    color: 'text-gray-400',   dot: 'bg-gray-400' },
  none:   { label: 'None',   color: 'text-gray-400',   dot: 'bg-gray-300' },
}

interface PriorityBadgeProps {
  priority: Priority
  showLabel?: boolean
  size?: 'sm' | 'md'
}

export default function PriorityBadge({ priority, showLabel = true, size = 'sm' }: PriorityBadgeProps) {
  const cfg = CONFIG[priority]
  return (
    <span className={clsx('flex items-center gap-1.5', cfg.color)}>
      <span className={clsx('rounded-sm flex-shrink-0', cfg.dot, size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5')} />
      {showLabel && <span className={clsx('font-medium', size === 'sm' ? 'text-xs' : 'text-sm')}>{cfg.label}</span>}
    </span>
  )
}
