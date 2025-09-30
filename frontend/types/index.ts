export interface User {
  id: string
  email: string
  createdAt: string
  updatedAt: string
}

export interface Task {
  id: string
  title: string
  description: string
  completed: boolean
  userId: string
  createdAt: string
  updatedAt: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
}

export interface TaskRequest {
  title: string
  description: string
}

export interface DailyTaskTemplate {
  id: string
  title: string
  description: string
  target: number
  notes: string
  isActive: boolean
  userId: string
  createdAt: string
  updatedAt: string
}

export interface DailyTask {
  id: string
  templateId?: string
  title: string
  description: string
  target: number
  completed: number
  date: string
  notes: string
  userId: string
  createdAt: string
  updatedAt: string
}

export interface DailyTaskTemplateRequest {
  title: string
  description: string
  target: number
  notes: string
}

export interface DailyTaskRequest {
  title: string
  description: string
  target: number
  date: string
  notes: string
}

export interface DailyTaskUpdateRequest {
  completed: number
  notes: string
}

export interface AuthResponse {
  message: string
  token: string
  user: User
}
