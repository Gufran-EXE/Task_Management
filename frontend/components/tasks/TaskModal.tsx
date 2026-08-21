'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { Priority, Status, Task } from '@/types'
import { useTaskContext } from '@/context/TaskContext'
import { MOCK_LABELS, MOCK_USERS } from '@/lib/mockData'
import PriorityBadge from '@/components/ui/PriorityBadge'
import StatusBadge from '@/components/ui/StatusBadge'
import TagChip from '@/components/ui/TagChip'

interface TaskModalProps {
  onClose: () => void
  initialStatus?: Status
  task?: Task
}

const STATUSES: Status[] = ['backlog', 'todo', 'doing', 'completed', 'on-hold']
const PRIORITIES: Priority[] = ['none', 'low', 'medium', 'high', 'urgent']

export default function TaskModal({ onClose, initialStatus = 'todo', task }: TaskModalProps) {
  const { addTask, updateTask } = useTaskContext()
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [status, setStatus] = useState<Status>(task?.status ?? initialStatus)
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'none')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '')
  const [selectedLabels, setSelectedLabels] = useState(task?.labels ?? [])
  const [selectedAssignees, setSelectedAssignees] = useState(task?.assignees ?? [])

  const toggleLabel = (label: typeof MOCK_LABELS[0]) => {
    setSelectedLabels(prev =>
      prev.find(l => l.id === label.id) ? prev.filter(l => l.id !== label.id) : [...prev, label]
    )
  }

  const toggleAssignee = (user: typeof MOCK_USERS[0]) => {
    setSelectedAssignees(prev =>
      prev.find(u => u.id === user.id) ? prev.filter(u => u.id !== user.id) : [...prev, user]
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    if (task) {
      updateTask(task.id, { title, description, status, priority, dueDate, labels: selectedLabels, assignees: selectedAssignees })
    } else {
      addTask({
        title,
        description,
        status,
        priority,
        dueDate,
        labels: selectedLabels,
        assignees: selectedAssignees,
        subtasks: [],
        comments: [],
        teams: [],
      })
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-lg border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            {task ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Title */}
          <div>
            <input
              autoFocus
              type="text"
              placeholder="Task title..."
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full text-base font-medium bg-transparent border-0 outline-none text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600"
              required
            />
          </div>

          {/* Description */}
          <textarea
            placeholder="Add description..."
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={3}
            className="w-full text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-accent text-gray-700 dark:text-gray-300 placeholder-gray-400 resize-none"
          />

          {/* Row: Status + Priority */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1 font-medium">Status</label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as Status)}
                className="w-full text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 outline-none text-gray-700 dark:text-gray-300"
              >
                {STATUSES.map(s => (
                  <option key={s} value={s}>{s === 'on-hold' ? 'On Hold' : s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1 font-medium">Priority</label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value as Priority)}
                className="w-full text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 outline-none text-gray-700 dark:text-gray-300"
              >
                {PRIORITIES.map(p => (
                  <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-xs text-gray-500 mb-1 font-medium">Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
              className="w-full text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 outline-none text-gray-700 dark:text-gray-300"
            />
          </div>

          {/* Labels */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5 font-medium">Labels</label>
            <div className="flex flex-wrap gap-1.5">
              {MOCK_LABELS.map(label => (
                <button
                  type="button"
                  key={label.id}
                  onClick={() => toggleLabel(label)}
                  className="transition-opacity"
                  style={{ opacity: selectedLabels.find(l => l.id === label.id) ? 1 : 0.4 }}
                >
                  <TagChip label={label} />
                </button>
              ))}
            </div>
          </div>

          {/* Assignees */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5 font-medium">Assignees</label>
            <div className="flex flex-wrap gap-1.5">
              {MOCK_USERS.map(user => (
                <button
                  type="button"
                  key={user.id}
                  onClick={() => toggleAssignee(user)}
                  className={`text-xs px-2 py-1 rounded-full border transition-colors ${
                    selectedAssignees.find(u => u.id === user.id)
                      ? 'accent-bg border-transparent text-white'
                      : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-400'
                  }`}
                >
                  {user.name}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl accent-bg text-sm font-semibold transition-opacity hover:opacity-90"
            >
              {task ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
