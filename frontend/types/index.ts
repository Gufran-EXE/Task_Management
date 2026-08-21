export type Priority = 'urgent' | 'high' | 'medium' | 'low' | 'none'
export type Status = 'todo' | 'doing' | 'completed' | 'on-hold' | 'backlog'
export type ThemeColor = 'amber' | 'blue' | 'pink' | 'rose' | 'emerald' | 'black'

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  initials: string
  title?: string
  username?: string
}

export interface Label {
  id: string
  name: string
  color: string
}

export interface Comment {
  id: string
  author: User
  content: string
  createdAt: string
  replies?: Comment[]
}

export interface SubTask {
  id: string
  title: string
  status: Status
  priority: Priority
  assignees: User[]
  dueDate?: string
}

export interface Task {
  id: string
  title: string
  description?: string
  status: Status
  priority: Priority
  assignees: User[]
  dueDate?: string
  startDate?: string
  labels: Label[]
  subtasks: SubTask[]
  comments: Comment[]
  reporter?: User
  teams?: string[]
  projectId?: string
  createdAt: string
  updatedAt: string
}

export interface Project {
  id: string
  name: string
  priority: Priority
  lead?: User
  dueDate?: string
  status: Status
  description?: string
  members: User[]
  createdAt: string
}

export interface FilterState {
  status: Status[]
  priority: Priority[]
  members: string[]
  labels: string[]
  teams: string[]
  reporter: string[]
  dueDateFrom?: string
  dueDateTo?: string
}

export interface FieldsState {
  priority: boolean
  members: boolean
  dueDate: boolean
  labels: boolean
  status: boolean
  reporter: boolean
}
