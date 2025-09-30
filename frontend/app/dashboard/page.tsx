'use client'

import { useState, useEffect, useRef } from 'react'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { LogOut, Plus, Search, Filter, Target, Calendar, BarChart3 } from 'lucide-react'
import TaskList, { TaskListRef } from '@/components/TaskList'
import TaskModal from '@/components/TaskModal'
import DailyTaskList, { DailyTaskListRef } from '@/components/DailyTaskList'
import DailyTaskModal from '@/components/DailyTaskModal'
import TaskHistory from '@/components/TaskHistory'
import PredefinedTasks from '@/components/PredefinedTasks'
import TemplateManager from '@/components/TemplateManager'
import toast from 'react-hot-toast'
import { Task, DailyTask, DailyTaskRequest, DailyTaskTemplateRequest } from '@/types'
import api from '@/lib/api'

function Dashboard() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const taskListRef = useRef<TaskListRef>(null)
  const dailyTaskListRef = useRef<DailyTaskListRef>(null)
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [showDailyTaskModal, setShowDailyTaskModal] = useState(false)
  const [showTaskHistory, setShowTaskHistory] = useState(false)
  const [showPredefinedTasks, setShowPredefinedTasks] = useState(false)
  const [showTemplateManager, setShowTemplateManager] = useState(false)
  const [editingDailyTask, setEditingDailyTask] = useState<DailyTask | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCompleted, setFilterCompleted] = useState<string>('all')
  const [tasks, setTasks] = useState<Task[]>([])
  const [dailyTasks, setDailyTasks] = useState<DailyTask[]>([])
  const [activeTab, setActiveTab] = useState<'tasks' | 'daily'>('daily')
  const [selectedDate, setSelectedDate] = useState(new Date().toLocaleDateString('en-CA'))

  // Load both task lists on component mount to ensure stats are always accurate
  useEffect(() => {
    // Trigger both components to load their data
    taskListRef.current?.refreshTasks()
    dailyTaskListRef.current?.refreshTasks()
  }, [])

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    router.push('/login')
  }

  const handleTaskSaved = () => {
    taskListRef.current?.refreshTasks()
    // Also refresh daily tasks to keep stats accurate
    dailyTaskListRef.current?.refreshTasks()
  }

  const handleTasksUpdate = (updatedTasks: Task[]) => {
    setTasks(updatedTasks)
  }

  const handleDailyTaskSaved = () => {
    dailyTaskListRef.current?.refreshTasks()
    // Also refresh regular tasks to keep stats accurate
    taskListRef.current?.refreshTasks()
  }

  const handleDailyTasksUpdate = (updatedTasks: DailyTask[]) => {
    setDailyTasks(updatedTasks)
  }

  const handlePredefinedTaskSelected = async (templateRequest: DailyTaskTemplateRequest) => {
    try {
      await api.post('/daily-task-templates', templateRequest)
      toast.success('Daily task template created successfully! Tasks will appear automatically every day.')
      
      // Refresh both task lists to keep stats accurate
      dailyTaskListRef.current?.refreshTasks()
      taskListRef.current?.refreshTasks()
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create daily task template')
    }
  }

  const handlePredefinedTasksComplete = () => {
    // Refresh both task lists to keep stats accurate
    dailyTaskListRef.current?.refreshTasks()
    taskListRef.current?.refreshTasks()
  }

  const handleEditDailyTask = (task: DailyTask | null) => {
    setEditingDailyTask(task)
    setShowDailyTaskModal(true)
  }

  const handleCloseDailyTaskModal = () => {
    setShowDailyTaskModal(false)
    setEditingDailyTask(null)
  }

  const handleTemplateCreated = () => {
    // Refresh both task lists to keep stats accurate
    dailyTaskListRef.current?.refreshTasks()
    taskListRef.current?.refreshTasks()
  }

  const getDailyTaskStats = () => {
    const totalTarget = dailyTasks.reduce((sum, task) => sum + task.target, 0)
    const totalCompleted = dailyTasks.reduce((sum, task) => sum + task.completed, 0)
    const completedTasks = dailyTasks.filter(task => task.completed >= task.target).length
    return { totalTarget, totalCompleted, completedTasks }
  }

  const getTotalTaskStats = () => {
    const regularTasks = tasks || []
    const dailyTasksList = dailyTasks || []
    
    const totalTasks = regularTasks.length + dailyTasksList.length
    const completedRegularTasks = regularTasks.filter(task => task.completed).length
    const completedDailyTasks = dailyTasksList.filter(task => task.completed >= task.target).length
    const totalCompleted = completedRegularTasks + completedDailyTasks
    
    return { totalTasks, totalCompleted }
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="space-y-4">

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 animate-slide-up">
            <div className="card card-elevated p-4">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-gradient-to-r from-slate-600 to-slate-700 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-xs font-medium text-slate-500">Total Tasks</p>
                  <p className="text-lg font-bold text-slate-900">
                    {getTotalTaskStats().totalTasks}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="card card-elevated p-4">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-xs font-medium text-slate-500">Completed</p>
                  <p className="text-lg font-bold text-slate-900">
                    {getTotalTaskStats().totalCompleted}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="card card-elevated p-4">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <Target className="w-4 h-4 text-white" />
                </div>
                <div className="ml-3">
                  <p className="text-xs font-medium text-slate-500">Daily Progress</p>
                  <p className="text-lg font-bold text-slate-900">
                    {getDailyTaskStats().totalCompleted}/{getDailyTaskStats().totalTarget}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="card card-elevated p-4">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-white" />
                </div>
                <div className="ml-3">
                  <p className="text-xs font-medium text-slate-500">Goals Achieved</p>
                  <p className="text-lg font-bold text-slate-900">
                    {getDailyTaskStats().completedTasks}/{dailyTasks.length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="card card-elevated animate-slide-up">
            <div className="flex items-center justify-between mb-3">
              <div className="flex space-x-1 bg-slate-100 rounded-lg p-1">
                <button
                  onClick={() => setActiveTab('daily')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    activeTab === 'daily'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Target className="h-4 w-4 inline mr-2" />
                  Daily Tasks
                </button>
                <button
                  onClick={() => setActiveTab('tasks')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    activeTab === 'tasks'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <svg className="h-4 w-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Regular Tasks
                </button>
              </div>
              
              <div className="flex items-center space-x-3">
                {activeTab === 'daily' && (
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-slate-500" />
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="input text-sm"
                    />
                  </div>
                )}
                <button
                  onClick={() => setShowTaskHistory(true)}
                  className="btn btn-secondary"
                >
                  <BarChart3 className="h-5 w-5 mr-2" />
                  History
                </button>
                {activeTab === 'daily' && (
                  <>
                    <button
                      onClick={() => setShowTemplateManager(true)}
                      className="btn btn-secondary"
                    >
                      <Target className="h-5 w-5 mr-2" />
                      Templates
                    </button>
                    <button
                      onClick={() => setShowPredefinedTasks(true)}
                      className="btn btn-secondary"
                    >
                      <Target className="h-5 w-5 mr-2" />
                      Quick Add
                    </button>
                  </>
                )}
                <button
                  onClick={() => activeTab === 'daily' ? setShowDailyTaskModal(true) : setShowTaskModal(true)}
                  className="btn btn-primary"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Add {activeTab === 'daily' ? 'Daily Task' : 'Task'}
                </button>
              </div>
            </div>

            {activeTab === 'tasks' && (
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
            )}
          </div>

          {/* Task List */}
          <div className="animate-slide-up">
            <div className={activeTab === 'daily' ? 'block' : 'hidden'}>
              <DailyTaskList 
                ref={dailyTaskListRef}
                selectedDate={selectedDate}
                onEditTask={handleEditDailyTask}
                onTasksUpdate={handleDailyTasksUpdate}
              />
            </div>
            <div className={activeTab === 'tasks' ? 'block' : 'hidden'}>
              <TaskList 
                ref={taskListRef}
                searchTerm={searchTerm}
                filterCompleted={filterCompleted}
                onEditTask={() => setShowTaskModal(true)}
                onTasksUpdate={handleTasksUpdate}
              />
            </div>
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

      {/* Daily Task Modal */}
      {showDailyTaskModal && (
        <DailyTaskModal
          isOpen={showDailyTaskModal}
          onClose={handleCloseDailyTaskModal}
          onTaskCreated={handleDailyTaskSaved}
          onTaskUpdated={handleDailyTaskSaved}
          editingTask={editingDailyTask}
          selectedDate={selectedDate}
        />
      )}

      {/* Task History Modal */}
      {showTaskHistory && (
        <TaskHistory
          onClose={() => setShowTaskHistory(false)}
        />
      )}

      {/* Template Manager Modal */}
      {showTemplateManager && (
        <TemplateManager
          isOpen={showTemplateManager}
          onClose={() => setShowTemplateManager(false)}
          onTemplateCreated={handleTemplateCreated}
        />
      )}

      {/* Predefined Tasks Modal */}
        {showPredefinedTasks && (
          <PredefinedTasks
            onTaskSelected={handlePredefinedTaskSelected}
            onClose={() => {
              setShowPredefinedTasks(false)
              handlePredefinedTasksComplete()
            }}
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
