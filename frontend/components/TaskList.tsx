'use client'

import { useState, useEffect, forwardRef, useImperativeHandle } from 'react'
import api from '@/lib/api'
import { Task } from '@/types'
import { Check, Edit, Trash2, Clock, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'

interface TaskListProps {
  searchTerm: string
  filterCompleted: string
  onEditTask?: () => void
  onTasksUpdate?: (tasks: Task[]) => void
}

export interface TaskListRef {
  refreshTasks: () => void
}

const TaskList = forwardRef<TaskListRef, TaskListProps>(({ searchTerm, filterCompleted, onEditTask, onTasksUpdate }, ref) => {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTasks()
  }, [])

  useImperativeHandle(ref, () => ({
    refreshTasks: fetchTasks
  }))

  const fetchTasks = async () => {
    try {
      // Always fetch all tasks for dashboard stats
      const response = await api.get('/tasks')
      const tasksData = response.data.tasks || []
      setTasks(tasksData)
      onTasksUpdate?.(tasksData)
    } catch (error) {
      toast.error('Failed to fetch tasks')
      setTasks([])
      onTasksUpdate?.([])
    } finally {
      setLoading(false)
    }
  }

  const toggleTask = async (taskId: string, completed: boolean) => {
    try {
      const task = (tasks || []).find(t => t.id === taskId)
      if (!task) return

      await api.put(`/tasks/${taskId}`, {
        title: task.title,
        description: task.description,
      })

      setTasks((tasks || []).map(t => 
        t.id === taskId ? { ...t, completed: !completed } : t
      ))
      
      // Update parent component with new tasks
      const updatedTasks = (tasks || []).map(t => 
        t.id === taskId ? { ...t, completed: !completed } : t
      )
      onTasksUpdate?.(updatedTasks)
      
      toast.success(`Task ${completed ? 'marked as active' : 'completed'}!`)
    } catch (error) {
      toast.error('Failed to update task')
    }
  }

  const deleteTask = async (taskId: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return

    try {
      await api.delete(`/tasks/${taskId}`)
      const updatedTasks = (tasks || []).filter(t => t.id !== taskId)
      setTasks(updatedTasks)
      onTasksUpdate?.(updatedTasks)
      toast.success('Task deleted successfully')
    } catch (error) {
      toast.error('Failed to delete task')
    }
  }

  const filteredTasks = (tasks || []).filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesFilter = filterCompleted === 'all' || 
                         (filterCompleted === 'true' && task.completed) ||
                         (filterCompleted === 'false' && !task.completed)
    
    return matchesSearch && matchesFilter
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="w-12 h-12 bg-gradient-to-r from-slate-600 to-slate-700 rounded-xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <p className="text-slate-600 font-medium">Loading your tasks...</p>
        </div>
      </div>
    )
  }

  if (filteredTasks.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 bg-gradient-to-r from-slate-100 to-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Clock className="h-10 w-10 text-slate-400" />
        </div>
        <h3 className="text-xl font-semibold text-slate-900 mb-2">No tasks found</h3>
        <p className="text-slate-600 mb-6 max-w-md mx-auto">
          {searchTerm ? 'Try adjusting your search terms or create a new task.' : 'Get started by creating your first task and boost your productivity.'}
        </p>
        <button
          onClick={() => onEditTask?.()}
          className="btn btn-primary"
        >
          <Plus className="h-5 w-5 mr-2" />
          Create First Task
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-slate-900">
          Your Tasks ({filteredTasks.length})
        </h3>
        <div className="flex items-center space-x-2 text-sm text-slate-500">
          <div className="status-dot status-active"></div>
          <span>Active</span>
          <div className="status-dot status-completed ml-4"></div>
          <span>Completed</span>
        </div>
      </div>
      
      {filteredTasks.map((task, index) => (
        <div
          key={task.id}
          className={`task-item group ${task.completed ? 'completed' : ''} animate-slide-up`}
          style={{ animationDelay: `${index * 0.1}s` }}
        >
          <div className="flex items-start space-x-4">
            <button
              onClick={() => toggleTask(task.id, task.completed)}
              className={`mt-1 flex-shrink-0 w-6 h-6 rounded-xl border-2 flex items-center justify-center transition-all duration-200 ${
                task.completed
                  ? 'bg-gradient-to-r from-green-500 to-green-600 border-green-500 text-white shadow-lg'
                  : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50'
              }`}
            >
              {task.completed && <Check className="h-4 w-4" />}
            </button>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className={`text-lg font-semibold text-gray-900 transition-all duration-200 ${
                    task.completed ? 'line-through text-gray-500' : ''
                  }`}>
                    {task.title}
                  </h3>
                  {task.description && (
                    <p className={`mt-2 text-gray-600 transition-all duration-200 ${
                      task.completed ? 'line-through text-gray-400' : ''
                    }`}>
                      {task.description}
                    </p>
                  )}
                  <div className="flex items-center space-x-4 mt-3">
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <div className={`status-dot ${task.completed ? 'status-completed' : 'status-active'}`}></div>
                      <span>{task.completed ? 'Completed' : 'Active'}</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      Created {new Date(task.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-all duration-200 ml-4">
                  <button
                    onClick={() => onEditTask?.()}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                    title="Edit task"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                    title="Delete task"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
})

TaskList.displayName = 'TaskList'

export default TaskList
