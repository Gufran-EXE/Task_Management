'use client'

import { useState } from 'react'
import { Plus, Calendar, MoreHorizontal, Search } from 'lucide-react'
import { useTaskContext } from '@/context/TaskContext'
import { Priority, Status, Project } from '@/types'
import Avatar, { AvatarGroup } from '@/components/ui/Avatar'
import PriorityBadge from '@/components/ui/PriorityBadge'
import StatusBadge from '@/components/ui/StatusBadge'
import Dropdown, { DropdownItem } from '@/components/ui/Dropdown'
import { MOCK_USERS } from '@/lib/mockData'

const STATUSES: Status[] = ['backlog', 'todo', 'doing', 'completed', 'on-hold']
const PRIORITIES: Priority[] = ['none', 'low', 'medium', 'high', 'urgent']

function AddProjectModal({ onClose, onAdd }: { onClose: () => void; onAdd: (p: Omit<Project, 'id' | 'createdAt'>) => void }) {
  const [name, setName] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [status, setStatus] = useState<Status>('todo')
  const [dueDate, setDueDate] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    onAdd({ name, priority, status, dueDate, members: [], description: '' })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">New Project</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors text-xl leading-none">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <input
            autoFocus
            type="text"
            placeholder="Project name..."
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-accent text-gray-900 dark:text-white placeholder-gray-400"
            required
          />
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1 font-medium">Status</label>
              <select value={status} onChange={e => setStatus(e.target.value as Status)} className="w-full text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 outline-none text-gray-700 dark:text-gray-300">
                {STATUSES.map(s => <option key={s} value={s}>{s === 'on-hold' ? 'On Hold' : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1 font-medium">Priority</label>
              <select value={priority} onChange={e => setPriority(e.target.value as Priority)} className="w-full text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 outline-none text-gray-700 dark:text-gray-300">
                {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1 font-medium">Due Date</label>
            <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 outline-none text-gray-700 dark:text-gray-300" />
          </div>
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">Cancel</button>
            <button type="submit" className="flex-1 py-2.5 rounded-xl accent-bg text-sm font-semibold transition-opacity hover:opacity-90">Create Project</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function ProjectsPage() {
  const { projects, addProject, deleteProject } = useTaskContext()
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)

  const filtered = projects.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      {showModal && <AddProjectModal onClose={() => setShowModal(false)} onAdd={addProject} />}

      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">Projects</h1>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-2 accent-bg rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity shadow-sm"
            >
              <Plus size={14} />
              <span className="hidden sm:inline">Add Project</span>
              <span className="sm:hidden">Add</span>
            </button>
          </div>
          {/* Search */}
          <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-2 w-full sm:max-w-xs">
            <Search size={14} className="text-gray-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search projects..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-transparent text-sm outline-none text-gray-700 dark:text-gray-200 placeholder-gray-400 w-full"
            />
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto p-4 sm:p-6">
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            {/* Table header */}
            <div className="flex items-center px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              <span className="flex-1">Project</span>
              <span className="w-28 hidden sm:block">Priority</span>
              <span className="w-28 hidden md:block">Status</span>
              <span className="w-28 hidden md:block">Lead</span>
              <span className="w-28 hidden lg:block">Due Date</span>
              <span className="w-8" />
            </div>

            {/* Rows */}
            {filtered.map(project => (
              <div
                key={project.id}
                className="flex items-center px-4 py-3.5 border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group"
              >
                {/* Name */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center text-white text-xs font-bold"
                      style={{ backgroundColor: 'var(--accent)' }}
                    >
                      {project.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{project.name}</p>
                      {project.description && (
                        <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{project.description}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Priority */}
                <div className="w-28 hidden sm:block">
                  <PriorityBadge priority={project.priority} />
                </div>

                {/* Status */}
                <div className="w-28 hidden md:block">
                  <StatusBadge status={project.status} pill />
                </div>

                {/* Lead */}
                <div className="w-28 hidden md:flex items-center gap-2">
                  {project.lead ? (
                    <>
                      <Avatar user={project.lead} size="xs" />
                      <span className="text-xs text-gray-600 dark:text-gray-400 truncate">{project.lead.name.split(' ')[0]}</span>
                    </>
                  ) : (
                    <span className="text-xs text-gray-300 dark:text-gray-600">—</span>
                  )}
                </div>

                {/* Due Date */}
                <div className="w-28 hidden lg:block">
                  {project.dueDate ? (
                    <span className="flex items-center gap-1 text-xs text-gray-500">
                      <Calendar size={11} />
                      {new Date(project.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}
                    </span>
                  ) : (
                    <span className="text-xs text-gray-300 dark:text-gray-600">—</span>
                  )}
                </div>

                {/* Actions */}
                <div className="w-8">
                  <Dropdown
                    trigger={
                      <button className="p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-400">
                        <MoreHorizontal size={14} />
                      </button>
                    }
                    align="right"
                  >
                    <DropdownItem danger onClick={() => deleteProject(project.id)}>
                      Delete project
                    </DropdownItem>
                  </Dropdown>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="py-16 text-center">
                <p className="text-sm text-gray-400">No projects found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
