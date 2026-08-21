'use client'

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { Task, Project, User, Status, Priority } from '@/types'
import { MOCK_TASKS, MOCK_PROJECTS, GUEST_USER } from '@/lib/mockData'
import { tasksApi, projectsApi, usersApi, getToken, setToken, clearToken } from '@/lib/api'

interface TaskContextType {
  tasks: Task[]
  projects: Project[]
  currentUser: User | null
  isUsingApi: boolean
  setCurrentUser: (user: User | null) => void
  setApiToken: (token: string, user: User) => void
  logout: () => void
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  addProject: (project: Omit<Project, 'id' | 'createdAt'>) => Promise<void>
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>
  deleteProject: (id: string) => Promise<void>
  getTask: (id: string) => Task | undefined
  refreshTasks: () => Promise<void>
  refreshProjects: () => Promise<void>
}

const TaskContext = createContext<TaskContextType>({} as TaskContextType)

// ── helpers to normalise backend docs to frontend shape ────────────────────
function normaliseTask(doc: any): Task {
  return {
    id: doc._id ?? doc.id,
    title: doc.title,
    description: doc.description ?? '',
    status: doc.status,
    priority: doc.priority,
    assignees: (doc.assignees ?? []).map(normaliseUser),
    dueDate: doc.dueDate ? doc.dueDate.slice(0, 10) : undefined,
    startDate: doc.startDate ? doc.startDate.slice(0, 10) : undefined,
    labels: doc.labels ?? [],
    subtasks: (doc.subtasks ?? []).map((s: any) => ({
      id: s._id ?? s.id,
      title: s.title,
      status: s.status,
      priority: s.priority,
      assignees: (s.assignees ?? []).map(normaliseUser),
      dueDate: s.dueDate ? s.dueDate.slice(0, 10) : undefined,
    })),
    comments: (doc.comments ?? []).map((c: any) => ({
      id: c._id ?? c.id,
      author: normaliseUser(c.author),
      content: c.content,
      createdAt: c.createdAt,
    })),
    reporter: doc.reporter ? normaliseUser(doc.reporter) : undefined,
    teams: doc.teams ?? [],
    projectId: doc.projectId ?? undefined,
    createdAt: doc.createdAt ?? new Date().toISOString(),
    updatedAt: doc.updatedAt ?? new Date().toISOString(),
  }
}

function normaliseUser(u: any): User {
  if (!u || typeof u === 'string') {
    return { id: u ?? 'unknown', name: 'Unknown', email: '', initials: '??' }
  }
  const id = u._id ?? u.id ?? ''
  const name: string = u.name ?? 'Unknown'
  const initials = name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
  return { id, name, email: u.email ?? '', initials, title: u.title, username: u.username }
}

function normaliseProject(doc: any): Project {
  return {
    id: doc._id ?? doc.id,
    name: doc.name,
    description: doc.description ?? '',
    priority: doc.priority,
    status: doc.status,
    lead: doc.lead ? normaliseUser(doc.lead) : undefined,
    members: (doc.members ?? []).map(normaliseUser),
    dueDate: doc.dueDate ? doc.dueDate.slice(0, 10) : undefined,
    createdAt: doc.createdAt ?? new Date().toISOString(),
  }
}

// Convert "YYYY-MM-DD" or empty string → full ISO or undefined
function toISO(date?: string): string | undefined {
  if (!date || date.trim() === '') return undefined
  if (date.includes('T')) return date
  return new Date(date + 'T00:00:00.000Z').toISOString()
}

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS)
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [isUsingApi, setIsUsingApi] = useState(false)

  // On mount, check if there's a saved token and restore session
  useEffect(() => {
    const token = getToken()
    if (token) {
      setIsUsingApi(true)
      usersApi.getMe()
        .then(u => setCurrentUser(normaliseUser(u)))
        .catch(() => {
          clearToken()
          setIsUsingApi(false)
        })
    }
  }, [])

  const setApiToken = (token: string, user: User) => {
    setToken(token)
    setIsUsingApi(true)
    setCurrentUser(user)
  }

  const logout = () => {
    clearToken()
    setIsUsingApi(false)
    setCurrentUser(null)
    setTasks(MOCK_TASKS)
    setProjects(MOCK_PROJECTS)
  }

  const refreshTasks = useCallback(async () => {
    if (!isUsingApi) return
    try {
      const docs = await tasksApi.getAll()
      setTasks(docs.map(normaliseTask))
    } catch (e) {
      console.error('Failed to load tasks:', e)
    }
  }, [isUsingApi])

  const refreshProjects = useCallback(async () => {
    if (!isUsingApi) return
    try {
      const docs = await projectsApi.getAll()
      setProjects(docs.map(normaliseProject))
    } catch (e) {
      console.error('Failed to load projects:', e)
    }
  }, [isUsingApi])

  useEffect(() => {
    if (isUsingApi) {
      refreshTasks()
      refreshProjects()
    }
  }, [isUsingApi, refreshTasks, refreshProjects])

  // ── Tasks CRUD ──────────────────────────────────────────────────────────────

  const addTask = async (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (isUsingApi) {
      // Only send fields the DTO accepts; strip client-only fields
      const isMongoId = (id: string) => /^[a-f\d]{24}$/i.test(id)
      const doc = await tasksApi.create({
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        dueDate: toISO(task.dueDate),
        startDate: toISO(task.startDate),
        teams: task.teams,
        projectId: task.projectId,
        // Only include real MongoDB IDs (skip mock ids like 'u1', 'u2')
        assignees: task.assignees.map(a => a.id).filter(isMongoId),
        // Strip 'id', '_id', '__v' from labels before sending
        labels: task.labels.map(({ id: _id, ...rest }: any) => {
          const { _id: mongoId, __v, ...clean } = rest
          return clean
        }),
      })
      setTasks(prev => [normaliseTask(doc), ...prev])
    } else {
      const newTask: Task = {
        ...task,
        id: `t${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      setTasks(prev => [...prev, newTask])
    }
  }

  const updateTask = async (id: string, updates: Partial<Task>) => {
    if (isUsingApi) {
      const isMongoId = (mid: string) => /^[a-f\d]{24}$/i.test(mid)
      const payload: Record<string, any> = {}
      if (updates.title !== undefined)       payload.title = updates.title
      if (updates.description !== undefined) payload.description = updates.description
      if (updates.status !== undefined)      payload.status = updates.status
      if (updates.priority !== undefined)    payload.priority = updates.priority
      if (updates.dueDate !== undefined)     payload.dueDate = toISO(updates.dueDate)
      if (updates.startDate !== undefined)   payload.startDate = toISO(updates.startDate)
      if (updates.teams !== undefined)       payload.teams = updates.teams
      if (updates.projectId !== undefined)   payload.projectId = updates.projectId
      if (updates.assignees !== undefined) {
        payload.assignees = updates.assignees.map(a => a.id).filter(isMongoId)
      }
      if (updates.labels !== undefined) {
        // Strip both 'id' (frontend) and '_id' (Mongoose subdoc) from labels
        payload.labels = updates.labels.map(({ id: _id, ...rest }: any) => {
          const { _id: mongoId, __v, ...clean } = rest
          return clean
        })
      }
      const doc = await tasksApi.update(id, payload)
      setTasks(prev => prev.map(t => (t.id === id ? normaliseTask(doc) : t)))
    } else {
      setTasks(prev =>
        prev.map(t => (t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t))
      )
    }
  }

  const deleteTask = async (id: string) => {
    if (isUsingApi) {
      await tasksApi.delete(id)
    }
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  // ── Projects CRUD ───────────────────────────────────────────────────────────

  const addProject = async (project: Omit<Project, 'id' | 'createdAt'>) => {
    if (isUsingApi) {
      const doc = await projectsApi.create({
        ...project,
        lead: project.lead?.id,
        members: project.members.map(m => m.id),
      })
      setProjects(prev => [normaliseProject(doc), ...prev])
    } else {
      const newProject: Project = {
        ...project,
        id: `p${Date.now()}`,
        createdAt: new Date().toISOString(),
      }
      setProjects(prev => [...prev, newProject])
    }
  }

  const updateProject = async (id: string, updates: Partial<Project>) => {
    if (isUsingApi) {
      const payload: any = { ...updates }
      if (updates.lead) payload.lead = updates.lead.id
      if (updates.members) payload.members = updates.members.map(m => m.id)
      const doc = await projectsApi.update(id, payload)
      setProjects(prev => prev.map(p => (p.id === id ? normaliseProject(doc) : p)))
    } else {
      setProjects(prev => prev.map(p => (p.id === id ? { ...p, ...updates } : p)))
    }
  }

  const deleteProject = async (id: string) => {
    if (isUsingApi) {
      await projectsApi.delete(id)
    }
    setProjects(prev => prev.filter(p => p.id !== id))
  }

  const getTask = (id: string) => tasks.find(t => t.id === id)

  return (
    <TaskContext.Provider
      value={{
        tasks,
        projects,
        currentUser,
        isUsingApi,
        setCurrentUser,
        setApiToken,
        logout,
        addTask,
        updateTask,
        deleteTask,
        addProject,
        updateProject,
        deleteProject,
        getTask,
        refreshTasks,
        refreshProjects,
      }}
    >
      {children}
    </TaskContext.Provider>
  )
}

export const useTaskContext = () => useContext(TaskContext)
