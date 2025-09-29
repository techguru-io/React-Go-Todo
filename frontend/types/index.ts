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

export interface AuthResponse {
  message: string
  token: string
  user: User
}
