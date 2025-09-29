'use client'

import { useState, useEffect, useRef } from 'react'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { LogOut, Plus, Search, Filter } from 'lucide-react'
import TaskList, { TaskListRef } from '@/components/TaskList'
import TaskModal from '@/components/TaskModal'
import toast from 'react-hot-toast'
import { Task } from '@/types'

function Dashboard() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const taskListRef = useRef<TaskListRef>(null)
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCompleted, setFilterCompleted] = useState<string>('all')
  const [tasks, setTasks] = useState<Task[]>([])

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    router.push('/login')
  }

  const handleTaskSaved = () => {
    taskListRef.current?.refreshTasks()
  }

  const handleTasksUpdate = (updatedTasks: Task[]) => {
    setTasks(updatedTasks)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Modern Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">TaskFlow</h1>
                  <p className="text-xs text-gray-500">Productivity Dashboard</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3 bg-gray-100 rounded-xl px-4 py-2">
                <div className="w-8 h-8 bg-gradient-to-r from-slate-600 to-slate-700 rounded-full flex items-center justify-center">
                  <span className="text-sm font-semibold text-white">
                    {user?.email?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-slate-900">{user?.email}</p>
                  <p className="text-xs text-slate-500">Online</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="btn btn-ghost text-slate-600 hover:text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Welcome Section */}
          <div className="text-center animate-fade-in">
            <h2 className="text-4xl font-bold text-slate-900 mb-2">
              Welcome back, <span className="text-gradient">{user?.email?.split('@')[0]}</span>
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Stay organized and boost your productivity with our intelligent task management system
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-up">
            <div className="card card-elevated">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-r from-slate-600 to-slate-700 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-slate-500">Total Tasks</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {(tasks || []).length}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="card card-elevated">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-slate-500">Completed</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {(tasks || []).filter(task => task.completed).length}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="card card-elevated">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-r from-amber-500 to-amber-600 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-slate-500">In Progress</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {(tasks || []).filter(task => !task.completed).length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="card card-elevated animate-slide-up">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-6">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h3>
                <button
                  onClick={() => setShowTaskModal(true)}
                  className="btn btn-primary"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Add New Task
                </button>
              </div>
              
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Search & Filter</h3>
                <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
                  <div className="flex-1">
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        placeholder="Search tasks..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="input pl-10"
                      />
                    </div>
                  </div>
                  
                  <div className="sm:w-48">
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Filter className="h-5 w-5 text-slate-400" />
                      </div>
                      <select
                        value={filterCompleted}
                        onChange={(e) => setFilterCompleted(e.target.value)}
                        className="input pl-10 appearance-none"
                      >
                        <option value="all">All Tasks</option>
                        <option value="false">Active</option>
                        <option value="true">Completed</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Task List */}
          <div className="animate-slide-up">
            <TaskList 
              ref={taskListRef}
              searchTerm={searchTerm}
              filterCompleted={filterCompleted}
              onEditTask={() => setShowTaskModal(true)}
              onTasksUpdate={handleTasksUpdate}
            />
          </div>
        </div>
      </main>

      {/* Task Modal */}
      {showTaskModal && (
        <TaskModal
          onClose={() => setShowTaskModal(false)}
          onTaskSaved={handleTaskSaved}
        />
      )}
    </div>
  )
}

export default function DashboardPage() {
  return (
    <AuthProvider>
      <Dashboard />
    </AuthProvider>
  )
}
