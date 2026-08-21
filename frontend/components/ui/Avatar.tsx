import { User } from '@/types'
import clsx from 'clsx'

interface AvatarProps {
  user: User
  size?: 'xs' | 'sm' | 'md' | 'lg'
  className?: string
}

const COLORS = [
  'bg-violet-500',
  'bg-blue-500',
  'bg-green-500',
  'bg-amber-500',
  'bg-pink-500',
  'bg-cyan-500',
  'bg-red-500',
  'bg-indigo-500',
]

function getColor(id: string) {
  const sum = id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  return COLORS[sum % COLORS.length]
}

const sizeMap = {
  xs: 'w-5 h-5 text-[9px]',
  sm: 'w-7 h-7 text-xs',
  md: 'w-8 h-8 text-sm',
  lg: 'w-10 h-10 text-base',
}

export default function Avatar({ user, size = 'sm', className }: AvatarProps) {
  return (
    <div
      className={clsx(
        'rounded-full flex items-center justify-center font-semibold text-white flex-shrink-0',
        sizeMap[size],
        getColor(user.id),
        className
      )}
      title={user.name}
    >
      {user.initials}
    </div>
  )
}

export function AvatarGroup({ users, max = 3, size = 'sm' }: { users: User[]; max?: number; size?: 'xs' | 'sm' | 'md' }) {
  const visible = users.slice(0, max)
  const remaining = users.length - max

  return (
    <div className="flex -space-x-1.5">
      {visible.map(u => (
        <Avatar key={u.id} user={u} size={size} className="ring-2 ring-white dark:ring-gray-900" />
      ))}
      {remaining > 0 && (
        <div
          className={clsx(
            'rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-300 font-semibold ring-2 ring-white dark:ring-gray-900',
            sizeMap[size],
            'text-[10px]'
          )}
        >
          +{remaining}
        </div>
      )}
    </div>
  )
}
