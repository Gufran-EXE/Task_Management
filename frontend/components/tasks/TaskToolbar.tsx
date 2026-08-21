'use client'

import { useState } from 'react'
import { Search, SlidersHorizontal, Columns3, LayoutGrid, List, Plus, Check } from 'lucide-react'
import { FieldsState, FilterState, Status, Priority } from '@/types'
import Dropdown from '@/components/ui/Dropdown'
import { MOCK_USERS, MOCK_LABELS } from '@/lib/mockData'
import TaskModal from './TaskModal'
import clsx from 'clsx'

interface TaskToolbarProps {
  view: 'board' | 'list'
  onViewChange: (v: 'board' | 'list') => void
  search: string
  onSearchChange: (s: string) => void
  fields: FieldsState
  onFieldsChange: (f: FieldsState) => void
  filters: FilterState
  onFiltersChange: (f: FilterState) => void
}

const FIELD_KEYS: (keyof FieldsState)[] = ['priority', 'members', 'dueDate', 'labels', 'status', 'reporter']
const FIELD_LABELS: Record<keyof FieldsState, string> = {
  priority: 'Priority', members: 'Members', dueDate: 'Due Date',
  labels: 'Labels', status: 'Status', reporter: 'Reporter',
}

const STATUSES: { value: Status; label: string }[] = [
  { value: 'backlog', label: 'Backlog' }, { value: 'todo', label: 'To Do' },
  { value: 'doing', label: 'Doing' }, { value: 'completed', label: 'Completed' },
  { value: 'on-hold', label: 'On Hold' },
]

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: 'urgent', label: 'Urgent' }, { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' }, { value: 'low', label: 'Low' },
  { value: 'none', label: 'None' },
]

export default function TaskToolbar({
  view, onViewChange, search, onSearchChange, fields, onFieldsChange, filters, onFiltersChange,
}: TaskToolbarProps) {
  const [showNewTask, setShowNewTask] = useState(false)

  const toggleField = (key: keyof FieldsState) =>
    onFieldsChange({ ...fields, [key]: !fields[key] })

  const toggleFilter = <K extends 'status' | 'priority' | 'members' | 'labels'>(key: K, value: string) => {
    const arr = filters[key] as string[]
    const next = arr.includes(value) ? arr.filter(v => v !== value) : [...arr, value]
    onFiltersChange({ ...filters, [key]: next })
  }

  const activeFilterCount =
    filters.status.length + filters.priority.length + filters.members.length + filters.labels.length

  return (
    <>
      {showNewTask && <TaskModal onClose={() => setShowNewTask(false)} />}

      {/* Row 1: search + action buttons */}
      <div className="flex items-center gap-2 flex-wrap">

        {/* Search — full width on mobile, capped on larger */}
        <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-2 flex-1 min-w-0 sm:max-w-xs">
          <Search size={14} className="text-gray-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            className="bg-transparent text-sm outline-none text-gray-700 dark:text-gray-200 placeholder-gray-400 w-full min-w-0"
          />
        </div>

        {/* Controls group — wraps as a row */}
        <div className="flex items-center gap-1.5 flex-wrap">

          {/* Fields */}
          <Dropdown
            trigger={
              <button className="flex items-center gap-1.5 px-2.5 py-2 text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors font-medium">
                <Columns3 size={14} />
                <span className="hidden sm:inline">Fields</span>
              </button>
            }
          >
            <div className="px-3 py-2">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                Show / Hide Fields
              </p>
              {FIELD_KEYS.map(key => (
                <button
                  key={key}
                  onClick={() => toggleField(key)}
                  className="w-full flex items-center justify-between py-1.5 text-sm text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <span>{FIELD_LABELS[key]}</span>
                  <span className={clsx(
                    'w-4 h-4 rounded border flex items-center justify-center',
                    fields[key] ? 'accent-bg border-transparent' : 'border-gray-300 dark:border-gray-600'
                  )}>
                    {fields[key] && <Check size={10} className="text-white" />}
                  </span>
                </button>
              ))}
            </div>
          </Dropdown>

          {/* Filter */}
          <Dropdown
            trigger={
              <button
                className="flex items-center gap-1.5 px-2.5 py-2 text-sm bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors font-medium relative"
                style={{ color: activeFilterCount > 0 ? 'var(--accent)' : undefined }}
              >
                <SlidersHorizontal size={14} />
                <span className="hidden sm:inline">Filter</span>
                {activeFilterCount > 0 && (
                  <span className="text-xs accent-bg text-white rounded-full w-4 h-4 flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            }
            className="w-60"
          >
            <div className="px-3 py-2 space-y-3">
              {[
                { label: 'Status',   items: STATUSES,    key: 'status'   as const, active: filters.status   as string[] },
                { label: 'Priority', items: PRIORITIES,  key: 'priority' as const, active: filters.priority as string[] },
              ].map(({ label, items, key, active }) => (
                <div key={key}>
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">{label}</p>
                  <div className="flex flex-wrap gap-1">
                    {items.map((item: any) => (
                      <button
                        key={item.value}
                        onClick={() => toggleFilter(key, item.value)}
                        className={clsx(
                          'text-xs px-2 py-0.5 rounded-full border transition-colors',
                          active.includes(item.value)
                            ? 'accent-bg border-transparent text-white'
                            : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                        )}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Members</p>
                <div className="flex flex-wrap gap-1">
                  {MOCK_USERS.map(u => (
                    <button
                      key={u.id}
                      onClick={() => toggleFilter('members', u.id)}
                      className={clsx(
                        'text-xs px-2 py-0.5 rounded-full border transition-colors',
                        filters.members.includes(u.id)
                          ? 'accent-bg border-transparent text-white'
                          : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                      )}
                    >
                      {u.name.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Labels</p>
                <div className="flex flex-wrap gap-1">
                  {MOCK_LABELS.map(l => (
                    <button
                      key={l.id}
                      onClick={() => toggleFilter('labels', l.id)}
                      className={clsx(
                        'text-xs px-2 py-0.5 rounded-full border transition-colors',
                        filters.labels.includes(l.id)
                          ? 'accent-bg border-transparent text-white'
                          : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                      )}
                    >
                      {l.name}
                    </button>
                  ))}
                </div>
              </div>

              {activeFilterCount > 0 && (
                <button
                  onClick={() => onFiltersChange({ status: [], priority: [], members: [], labels: [], teams: [], reporter: [] })}
                  className="w-full text-xs text-red-500 hover:text-red-600 py-1 text-center transition-colors"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </Dropdown>

          {/* View toggle */}
          <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
            <button
              onClick={() => onViewChange('list')}
              className={clsx(
                'flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors',
                view === 'list'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              )}
            >
              <List size={13} />
              <span className="hidden sm:inline">List</span>
            </button>
            <button
              onClick={() => onViewChange('board')}
              className={clsx(
                'flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors',
                view === 'board'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              )}
            >
              <LayoutGrid size={13} />
              <span className="hidden sm:inline">Board</span>
            </button>
          </div>

          {/* Add Task */}
          <button
            onClick={() => setShowNewTask(true)}
            className="flex items-center gap-1.5 px-3 sm:px-4 py-2 accent-bg rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity shadow-sm"
          >
            <Plus size={14} />
            <span className="hidden sm:inline">Add Task</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </div>
    </>
  )
}
