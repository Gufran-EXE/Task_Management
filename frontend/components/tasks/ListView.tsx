'use client'

import { useState } from 'react'
import { ChevronDown, ChevronRight, Plus } from 'lucide-react'
import { Task, Status, FieldsState } from '@/types'
import TaskRow from './TaskRow'
import TaskModal from './TaskModal'
import StatusBadge from '@/components/ui/StatusBadge'

interface ListViewProps {
  tasks: Task[]
  fields: FieldsState
}

const GROUPS: Status[] = ['todo', 'doing', 'completed', 'on-hold', 'backlog']

export default function ListView({ tasks, fields }: ListViewProps) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const [addingToStatus, setAddingToStatus] = useState<Status | null>(null)

  const toggle = (status: string) =>
    setCollapsed(prev => ({ ...prev, [status]: !prev[status] }))

  return (
    <>
      {addingToStatus && (
        <TaskModal onClose={() => setAddingToStatus(null)} initialStatus={addingToStatus} />
      )}

      <div className="space-y-2">
        {GROUPS.map(status => {
          const groupTasks = tasks.filter(t => t.status === status)
          if (groupTasks.length === 0) return null
          const isCollapsed = collapsed[status]

          return (
            <div
              key={status}
              className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden"
            >
              {/* Group header */}
              <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                <button
                  onClick={() => toggle(status)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                >
                  {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                </button>
                <StatusBadge status={status} showDot />
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 ml-0.5">
                  {status === 'on-hold' ? 'On Hold' : status.charAt(0).toUpperCase() + status.slice(1)}
                </span>
                <span className="text-xs text-gray-400 bg-gray-200 dark:bg-gray-700 rounded-full px-1.5 py-0.5 font-medium">
                  {groupTasks.length}
                </span>

                {/* Column headers on first group */}
                <div className="ml-auto flex items-center gap-2">
                  {fields.priority && <span className="w-24 text-xs text-gray-400 hidden sm:block">Priority</span>}
                  {fields.members && <span className="w-20 text-xs text-gray-400 hidden sm:block">Members</span>}
                  {fields.labels && <span className="w-32 text-xs text-gray-400 hidden sm:block">Labels</span>}
                  {fields.dueDate && <span className="w-24 text-xs text-gray-400 hidden sm:block">Due Date</span>}
                  <span className="w-6" />
                </div>
              </div>

              {/* Rows */}
              {!isCollapsed && (
                <>
                  {groupTasks.map(task => (
                    <TaskRow key={task.id} task={task} fields={fields} />
                  ))}
                  <button
                    onClick={() => setAddingToStatus(status)}
                    className="flex items-center gap-1.5 w-full px-4 py-2 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <Plus size={12} />
                    Add Task
                  </button>
                </>
              )}
            </div>
          )
        })}
      </div>
    </>
  )
}
