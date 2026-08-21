'use client'

import Link from 'next/link'
import { Calendar, MoreHorizontal } from 'lucide-react'
import { Task } from '@/types'
import { AvatarGroup } from '@/components/ui/Avatar'
import PriorityBadge from '@/components/ui/PriorityBadge'
import TagChip from '@/components/ui/TagChip'
import Dropdown, { DropdownItem } from '@/components/ui/Dropdown'
import { useTaskContext } from '@/context/TaskContext'
import { useState } from 'react'
import TaskModal from './TaskModal'

interface TaskCardProps {
  task: Task
}

function isOverdue(date?: string) {
  if (!date) return false
  return new Date(date) < new Date()
}

export default function TaskCard({ task }: TaskCardProps) {
  const { deleteTask } = useTaskContext()
  const [editing, setEditing] = useState(false)

  return (
    <>
      {editing && <TaskModal onClose={() => setEditing(false)} task={task} />}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-3.5 hover:border-gray-300 dark:hover:border-gray-700 transition-all hover:shadow-sm group">
        {/* Top: priority + menu */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <PriorityBadge priority={task.priority} showLabel={false} />
          <Dropdown
            trigger={
              <button className="p-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400">
                <MoreHorizontal size={14} />
              </button>
            }
            align="right"
          >
            <DropdownItem onClick={() => setEditing(true)}>Edit task</DropdownItem>
            <DropdownItem danger onClick={() => deleteTask(task.id)}>Delete task</DropdownItem>
          </Dropdown>
        </div>

        {/* Title */}
        <Link href={`/tasks/${task.id}`}>
          <h3 className="text-sm font-medium text-gray-900 dark:text-white hover:accent-text transition-colors leading-snug mb-2 line-clamp-2">
            {task.title}
          </h3>
        </Link>

        {/* Labels */}
        {task.labels.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2.5">
            {task.labels.slice(0, 2).map(l => (
              <TagChip key={l.id} label={l} small />
            ))}
            {task.labels.length > 2 && (
              <span className="text-[10px] text-gray-400">+{task.labels.length - 2}</span>
            )}
          </div>
        )}

        {/* Footer: avatars + date */}
        <div className="flex items-center justify-between mt-2">
          <AvatarGroup users={task.assignees} max={3} size="xs" />
          {task.dueDate && (
            <span
              className={`flex items-center gap-1 text-[11px] font-medium ${
                isOverdue(task.dueDate) ? 'text-red-500' : 'text-gray-400 dark:text-gray-500'
              }`}
            >
              <Calendar size={10} />
              {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          )}
        </div>
      </div>
    </>
  )
}
