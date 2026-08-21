'use client'

import { useState, useMemo } from 'react'
import { useTaskContext } from '@/context/TaskContext'
import { FieldsState, FilterState } from '@/types'
import TaskToolbar from '@/components/tasks/TaskToolbar'
import BoardView from '@/components/tasks/BoardView'
import ListView from '@/components/tasks/ListView'

const DEFAULT_FIELDS: FieldsState = {
  priority: true,
  members: true,
  dueDate: true,
  labels: true,
  status: true,
  reporter: false,
}

const DEFAULT_FILTERS: FilterState = {
  status: [],
  priority: [],
  members: [],
  labels: [],
  teams: [],
  reporter: [],
}

export default function TasksPage() {
  const { tasks } = useTaskContext()
  const [view, setView] = useState<'board' | 'list'>('board')
  const [search, setSearch] = useState('')
  const [fields, setFields] = useState<FieldsState>(DEFAULT_FIELDS)
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS)

  const filteredTasks = useMemo(() => {
    let result = [...tasks]
    if (search) {
      result = result.filter(t =>
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.description?.toLowerCase().includes(search.toLowerCase())
      )
    }
    if (filters.status.length)   result = result.filter(t => filters.status.includes(t.status))
    if (filters.priority.length) result = result.filter(t => filters.priority.includes(t.priority))
    if (filters.members.length)  result = result.filter(t => t.assignees.some(a => filters.members.includes(a.id)))
    if (filters.labels.length)   result = result.filter(t => t.labels.some(l => filters.labels.includes(l.id)))
    return result
  }, [tasks, search, filters])

  return (
    <div className="flex flex-col h-full">
      {/* Page header */}
      <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
        <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4">Tasks</h1>
        <TaskToolbar
          view={view}
          onViewChange={setView}
          search={search}
          onSearchChange={setSearch}
          fields={fields}
          onFieldsChange={setFields}
          filters={filters}
          onFiltersChange={setFilters}
        />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4 sm:p-6">
        {view === 'board' ? (
          <BoardView tasks={filteredTasks} />
        ) : (
          <ListView tasks={filteredTasks} fields={fields} />
        )}
      </div>
    </div>
  )
}
