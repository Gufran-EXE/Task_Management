'use client'

import { useParams, useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  ArrowLeft, ChevronDown, MessageSquare, Plus,
  Send, Tag, ClipboardList, Pencil, Check, X,
} from 'lucide-react'
import { useTaskContext } from '@/context/TaskContext'
import { Status, Priority, Comment, SubTask } from '@/types'
import Avatar, { AvatarGroup } from '@/components/ui/Avatar'
import PriorityBadge from '@/components/ui/PriorityBadge'
import StatusBadge from '@/components/ui/StatusBadge'
import TagChip from '@/components/ui/TagChip'
import Dropdown, { DropdownItem } from '@/components/ui/Dropdown'
import { MOCK_USERS, MOCK_LABELS, GUEST_USER } from '@/lib/mockData'
import { tasksApi } from '@/lib/api'
import clsx from 'clsx'

const STATUSES: Status[] = ['backlog', 'todo', 'doing', 'completed', 'on-hold']
const PRIORITIES: Priority[] = ['none', 'low', 'medium', 'high', 'urgent']

export default function TaskDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const { getTask, updateTask, currentUser } = useTaskContext()
  const task = getTask(id as string)

  const [comment, setComment] = useState('')
  const [editingTitle, setEditingTitle] = useState(false)
  const [titleValue, setTitleValue] = useState(task?.title ?? '')
  const [showSubtaskForm, setShowSubtaskForm] = useState(false)
  const [subtaskTitle, setSubtaskTitle] = useState('')

  if (!task) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-gray-500 dark:text-gray-400 mb-3">Task not found</p>
          <button onClick={() => router.push('/tasks')} className="accent-text text-sm font-medium hover:underline">
            ← Back to Tasks
          </button>
        </div>
      </div>
    )
  }

  const addSubtask = async () => {
    if (!subtaskTitle.trim() || !task) return
    const newSubtask: SubTask = {
      id: `st${Date.now()}`,
      title: subtaskTitle,
      status: 'todo',
      priority: 'none',
      assignees: [],
    }
    updateTask(task.id, { subtasks: [...task.subtasks, newSubtask] })
    try {
      await tasksApi.addSubtask(task.id, { title: subtaskTitle, status: 'todo', priority: 'none' })
    } catch { /* optimistic already applied */ }
    setSubtaskTitle('')
    setShowSubtaskForm(false)
  }

  const toggleSubtask = (stId: string) => {
    if (!task) return
    const updated = task.subtasks.map(st =>
      st.id === stId
        ? { ...st, status: (st.status === 'completed' ? 'todo' : 'completed') as Status }
        : st
    )
    updateTask(task.id, { subtasks: updated })
  }

  const addComment = () => {
    if (!comment.trim()) return
    const newComment: Comment = {
      id: `c${Date.now()}`,
      author: currentUser ?? GUEST_USER,
      content: comment,
      createdAt: new Date().toISOString(),
    }
    updateTask(task.id, { comments: [...task.comments, newComment] })
    setComment('')
  }

  const saveTitle = () => {
    if (titleValue.trim()) updateTask(task.id, { title: titleValue })
    setEditingTitle(false)
  }

  return (
    <div className="flex flex-col lg:flex-row h-full overflow-auto lg:overflow-hidden">
      {/* Main content — fills all space left of the details panel */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 min-w-0">
        {/* Back */}
        <button
          onClick={() => router.push('/tasks')}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 mb-5 transition-colors max-w-2xl mx-auto"
        >
          <ArrowLeft size={14} />
          Back to Tasks
        </button>

        {/* Title */}
        <div className="mb-4 max-w-2xl mx-auto">
          {editingTitle ? (
            <div className="flex items-center gap-2">
              <input
                autoFocus
                value={titleValue}
                onChange={e => setTitleValue(e.target.value)}
                onBlur={saveTitle}
                onKeyDown={e => e.key === 'Enter' && saveTitle()}
                className="flex-1 text-2xl font-bold text-gray-900 dark:text-white bg-transparent border-b-2 border-accent outline-none"
              />
            </div>
          ) : (
            <h1
              className="text-2xl font-bold text-gray-900 dark:text-white cursor-pointer hover:opacity-80 group flex items-center gap-2"
              onClick={() => setEditingTitle(true)}
            >
              {task.title}
              <Pencil size={14} className="opacity-0 group-hover:opacity-50 transition-opacity text-gray-400" />
            </h1>
          )}
        </div>

        {/* Description */}
        <div className="mb-6 max-w-2xl mx-auto">
          <textarea
            value={task.description ?? ''}
            onChange={e => updateTask(task.id, { description: e.target.value })}
            placeholder="Add a description..."
            rows={4}
            className="w-full text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-accent resize-none placeholder-gray-400"
          />
        </div>

        {/* Labels */}
        <div className="mb-6 max-w-2xl mx-auto">
          <div className="flex items-center gap-2 mb-2">
            <Tag size={14} className="text-gray-400" />
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Labels</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {task.labels.map(l => (
              <TagChip
                key={l.id}
                label={l}
                onRemove={() =>
                  updateTask(task.id, { labels: task.labels.filter(x => x.id !== l.id) })
                }
              />
            ))}
            <Dropdown
              trigger={
                <button className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-dashed border-gray-300 dark:border-gray-600 text-xs text-gray-400 hover:border-gray-400 transition-colors">
                  <Plus size={10} />
                  Add label
                </button>
              }
            >
              <div className="p-2 flex flex-wrap gap-1 max-w-[200px]">
                {MOCK_LABELS.map(l => (
                  <button
                    key={l.id}
                    onClick={() => {
                      if (!task.labels.find(x => x.id === l.id))
                        updateTask(task.id, { labels: [...task.labels, l] })
                    }}
                    className="transition-opacity"
                    style={{ opacity: task.labels.find(x => x.id === l.id) ? 0.4 : 1 }}
                  >
                    <TagChip label={l} />
                  </button>
                ))}
              </div>
            </Dropdown>
          </div>
        </div>

        {/* Subtasks */}
        <div className="mb-6 max-w-2xl mx-auto">
          <div className="flex items-center gap-2 mb-3">
            <ClipboardList size={14} className="text-gray-400" />
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Subtasks ({task.subtasks.length})
            </span>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            {task.subtasks.map(st => (
              <div
                key={st.id}
                className="flex items-center gap-3 px-4 py-2.5 border-b border-gray-100 dark:border-gray-800 last:border-0"
              >
                <button
                  onClick={() => toggleSubtask(st.id)}
                  className={clsx(
                    'w-3.5 h-3.5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors',
                    st.status === 'completed'
                      ? 'accent-bg border-transparent'
                      : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                  )}
                >
                  {st.status === 'completed' && <Check size={9} className="text-white" />}
                </button>
                <span className={clsx('flex-1 text-sm', st.status === 'completed' && 'line-through text-gray-400')}>
                  {st.title}
                </span>
                <PriorityBadge priority={st.priority} showLabel={false} />
                <AvatarGroup users={st.assignees} max={2} size="xs" />
                {st.dueDate && (
                  <span className="text-xs text-gray-400">
                    {new Date(st.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                )}
              </div>
            ))}

            {/* Inline add subtask form */}
            {showSubtaskForm ? (
              <div className="flex items-center gap-2 px-4 py-2.5 border-t border-gray-100 dark:border-gray-800">
                <div className="w-3.5 h-3.5 rounded border-2 border-gray-300 dark:border-gray-600 flex-shrink-0" />
                <input
                  autoFocus
                  type="text"
                  placeholder="Subtask title..."
                  value={subtaskTitle}
                  onChange={e => setSubtaskTitle(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') addSubtask()
                    if (e.key === 'Escape') { setShowSubtaskForm(false); setSubtaskTitle('') }
                  }}
                  className="flex-1 text-sm bg-transparent outline-none text-gray-900 dark:text-white placeholder-gray-400"
                />
                <button onClick={addSubtask} className="p-1 accent-text hover:opacity-70 transition-opacity">
                  <Check size={14} />
                </button>
                <button onClick={() => { setShowSubtaskForm(false); setSubtaskTitle('') }} className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                  <X size={14} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowSubtaskForm(true)}
                className="flex items-center gap-2 w-full px-4 py-2.5 text-xs text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <Plus size={12} />
                Add Subtask
              </button>
            )}
          </div>
        </div>

        {/* Comments */}
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-2 mb-3">
            <MessageSquare size={14} className="text-gray-400" />
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Comments ({task.comments.length})
            </span>
          </div>
          <div className="space-y-3 mb-4">
            {task.comments.map(c => (
              <div key={c.id} className="flex gap-3">
                <Avatar user={c.author} size="sm" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-gray-900 dark:text-white">{c.author.name}</span>
                    <span className="text-xs text-gray-400">
                      {new Date(c.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 text-sm text-gray-700 dark:text-gray-300">
                    {c.content}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Add comment */}
          <div className="flex gap-3">
            <Avatar user={currentUser ?? GUEST_USER} size="sm" />
            <div className="flex-1 flex items-center gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2">
              <input
                type="text"
                placeholder="Write a comment..."
                value={comment}
                onChange={e => setComment(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addComment()}
                className="flex-1 bg-transparent text-sm outline-none text-gray-700 dark:text-gray-300 placeholder-gray-400"
              />
              <button
                onClick={addComment}
                disabled={!comment.trim()}
                className="accent-text disabled:text-gray-300 transition-colors hover:opacity-80"
              >
                <Send size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right panel — Details */}
      <div className="w-full lg:w-72 xl:w-80 lg:flex-shrink-0 border-t lg:border-t-0 lg:border-l border-gray-200 dark:border-gray-800 overflow-y-auto px-5 py-6 bg-white dark:bg-gray-950">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Details</h3>

        <div className="space-y-4">
          {/* Status */}
          <div>
            <label className="text-xs text-gray-400 block mb-1.5">Status</label>
            <Dropdown
              trigger={
                <button className="flex items-center gap-2 text-sm w-full">
                  <StatusBadge status={task.status} showDot />
                  <ChevronDown size={12} className="text-gray-400 ml-auto" />
                </button>
              }
            >
              {STATUSES.map(s => (
                <DropdownItem
                  key={s}
                  active={task.status === s}
                  onClick={() => updateTask(task.id, { status: s })}
                >
                  <StatusBadge status={s} showDot />
                </DropdownItem>
              ))}
            </Dropdown>
          </div>

          {/* Priority */}
          <div>
            <label className="text-xs text-gray-400 block mb-1.5">Priority</label>
            <Dropdown
              trigger={
                <button className="flex items-center gap-2 text-sm w-full">
                  <PriorityBadge priority={task.priority} />
                  <ChevronDown size={12} className="text-gray-400 ml-auto" />
                </button>
              }
            >
              {PRIORITIES.map(p => (
                <DropdownItem
                  key={p}
                  active={task.priority === p}
                  onClick={() => updateTask(task.id, { priority: p })}
                >
                  <PriorityBadge priority={p} />
                </DropdownItem>
              ))}
            </Dropdown>
          </div>

          {/* Members */}
          <div>
            <label className="text-xs text-gray-400 block mb-1.5">Members</label>
            <div className="flex items-center gap-1.5 flex-wrap">
              <AvatarGroup users={task.assignees} max={4} size="sm" />
              <Dropdown
                trigger={
                  <button className="w-7 h-7 rounded-full border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center text-gray-400 hover:border-gray-400 transition-colors">
                    <Plus size={12} />
                  </button>
                }
              >
                {MOCK_USERS.map(u => (
                  <DropdownItem
                    key={u.id}
                    active={!!task.assignees.find(a => a.id === u.id)}
                    onClick={() => {
                      const exists = task.assignees.find(a => a.id === u.id)
                      updateTask(task.id, {
                        assignees: exists
                          ? task.assignees.filter(a => a.id !== u.id)
                          : [...task.assignees, u],
                      })
                    }}
                  >
                    <Avatar user={u} size="xs" />
                    {u.name}
                  </DropdownItem>
                ))}
              </Dropdown>
            </div>
          </div>

          {/* Dates */}
          <div>
            <label className="text-xs text-gray-400 block mb-1.5">Due Date</label>
            <input
              type="date"
              value={task.dueDate ?? ''}
              onChange={e => updateTask(task.id, { dueDate: e.target.value })}
              className="w-full text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1.5 outline-none text-gray-700 dark:text-gray-300"
            />
          </div>

          {/* Reporter */}
          {task.reporter && (
            <div>
              <label className="text-xs text-gray-400 block mb-1.5">Reporter</label>
              <div className="flex items-center gap-2">
                <Avatar user={task.reporter} size="xs" />
                <span className="text-sm text-gray-700 dark:text-gray-300">{task.reporter.name}</span>
              </div>
            </div>
          )}

          {/* Teams */}
          {task.teams && task.teams.length > 0 && (
            <div>
              <label className="text-xs text-gray-400 block mb-1.5">Teams</label>
              <div className="flex flex-wrap gap-1">
                {task.teams.map(team => (
                  <span
                    key={team}
                    className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-full"
                  >
                    {team}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Created */}
          <div>
            <label className="text-xs text-gray-400 block mb-1">Created</label>
            <span className="text-xs text-gray-500">
              {new Date(task.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
