'use client'

import Link from 'next/link'
import { Calendar, MoreHorizontal } from 'lucide-react'
import { Task, FieldsState } from '@/types'
import { AvatarGroup } from '@/components/ui/Avatar'
import PriorityBadge from '@/components/ui/PriorityBadge'
import TagChip from '@/components/ui/TagChip'
import Dropdown, { DropdownItem } from '@/components/ui/Dropdown'
import { useTaskContext } from '@/context/TaskContext'
import { useState } from 'react'
import TaskModal from './TaskModal'

interface TaskRowProps {
  task: Task
  fields: FieldsState
}

function isOverdue(date?: string) {
  if (!date) return false
  return new Date(date) < new Date()
}

export default function TaskRow({ task, fields }: TaskRowProps) {
  const { deleteTask } = useTaskContext()
  const [editing, setEditing] = useState(false)

  return (
    <>
      {editing && <TaskModal onClose={() => setEditing(false)} task={task} />}
      <div className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800/50 group border-b border-gray-100 dark:border-gray-800 last:border-0 transition-colors">
        {/* Checkbox */}
        <input
          type="checkbox"
          checked={task.status === 'completed'}
          readOnly
          className="w-3.5 h-3.5 rounded border-gray-300 dark:border-gray-600 accent-ring cursor-pointer"
        />

        {/* Title */}
        <Link href={`/tasks/${task.id}`} className="flex-1 min-w-0">
          <span className="text-sm text-gray-900 dark:text-white hover:accent-text transition-colors truncate block">
            {task.title}
          </span>
        </Link>

        {/* Priority */}
        {fields.priority && (
          <div className="w-24 flex-shrink-0">
            <PriorityBadge priority={task.priority} />
          </div>
        )}

        {/* Members */}
        {fields.members && (
          <div className="w-20 flex-shrink-0">
            <AvatarGroup users={task.assignees} max={3} size="xs" />
          </div>
        )}

        {/* Labels */}
        {fields.labels && (
          <div className="w-32 flex-shrink-0 flex flex-wrap gap-1">
            {task.labels.slice(0, 1).map(l => (
              <TagChip key={l.id} label={l} small />
            ))}
            {task.labels.length > 1 && (
              <span className="text-[10px] text-gray-400">+{task.labels.length - 1}</span>
            )}
          </div>
        )}

        {/* Due Date */}
        {fields.dueDate && (
          <div className="w-24 flex-shrink-0">
            {task.dueDate ? (
              <span
                className={`flex items-center gap-1 text-xs font-medium ${
                  isOverdue(task.dueDate) ? 'text-red-500' : 'text-gray-400 dark:text-gray-500'
                }`}
              >
                <Calendar size={11} />
                {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            ) : (
              <span className="text-xs text-gray-300 dark:text-gray-600">—</span>
            )}
          </div>
        )}

        {/* Actions */}
        <Dropdown
          trigger={
            <button className="p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-400">
              <MoreHorizontal size={14} />
            </button>
          }
          align="right"
        >
          <DropdownItem onClick={() => setEditing(true)}>Edit task</DropdownItem>
          <DropdownItem danger onClick={() => deleteTask(task.id)}>Delete task</DropdownItem>
        </Dropdown>
      </div>
    </>
  )
}
