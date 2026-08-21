import { Status } from '@/types'
import clsx from 'clsx'

const CONFIG: Record<Status, { label: string; dot: string; bg: string; text: string }> = {
  backlog:   { label: 'Backlog',   dot: 'bg-gray-400',   bg: 'bg-gray-100 dark:bg-gray-800',   text: 'text-gray-600 dark:text-gray-300' },
  todo:      { label: 'To Do',     dot: 'bg-blue-400',   bg: 'bg-blue-50 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-300' },
  doing:     { label: 'Doing',     dot: 'bg-violet-500', bg: 'bg-violet-50 dark:bg-violet-900/30', text: 'text-violet-600 dark:text-violet-300' },
  completed: { label: 'Completed', dot: 'bg-green-500',  bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-600 dark:text-green-300' },
  'on-hold': { label: 'On Hold',   dot: 'bg-amber-500',  bg: 'bg-amber-50 dark:bg-amber-900/30', text: 'text-amber-600 dark:text-amber-300' },
}

interface StatusBadgeProps {
  status: Status
  showDot?: boolean
  pill?: boolean
}

export default function StatusBadge({ status, showDot = true, pill = false }: StatusBadgeProps) {
  const cfg = CONFIG[status]
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 text-xs font-medium',
        pill && `px-2.5 py-0.5 rounded-full ${cfg.bg} ${cfg.text}`,
        !pill && cfg.text
      )}
    >
      {showDot && <span className={clsx('w-2 h-2 rounded-full flex-shrink-0', cfg.dot)} />}
      {cfg.label}
    </span>
  )
}
