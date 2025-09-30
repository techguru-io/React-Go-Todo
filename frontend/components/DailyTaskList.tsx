'use client'

import { useState, useEffect, forwardRef, useImperativeHandle } from 'react'
import api from '@/lib/api'
import { DailyTask } from '@/types'
import { Check, Edit, Trash2, Plus, Target, TrendingUp, Calendar } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'

interface DailyTaskListProps {
  selectedDate?: string
  onEditTask?: (task: DailyTask | null) => void
  onTasksUpdate?: (tasks: DailyTask[]) => void
}

export interface DailyTaskListRef {
  refreshTasks: () => void
}

const DailyTaskList = forwardRef<DailyTaskListRef, DailyTaskListProps>(({ selectedDate, onEditTask, onTasksUpdate }, ref) => {
  const [dailyTasks, setDailyTasks] = useState<DailyTask[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDailyTasks()
  }, [selectedDate])

  useImperativeHandle(ref, () => ({
    refreshTasks: fetchDailyTasks
  }))

  const fetchDailyTasks = async () => {
    try {
      setLoading(true)
      let response
      
      if (selectedDate) {
        response = await api.get(`/daily-tasks/date/${selectedDate}`)
      } else {
        response = await api.get('/daily-tasks/today')
      }
      
      const tasksData = response.data.dailyTasks || []
      setDailyTasks(tasksData)
      onTasksUpdate?.(tasksData)
    } catch (error: any) {
      console.error('Failed to fetch daily tasks:', error)
      toast.error(error.response?.data?.error || 'Failed to fetch daily tasks')
      setDailyTasks([])
      onTasksUpdate?.([])
    } finally {
      setLoading(false)
    }
  }

  const updateTaskProgress = async (taskId: string, completed: number) => {
    try {
      await api.put(`/daily-tasks/${taskId}`, {
        completed: completed,
        notes: dailyTasks.find(t => t.id === taskId)?.notes || ''
      })

      setDailyTasks(dailyTasks.map(t => 
        t.id === taskId ? { ...t, completed: completed } : t
      ))
      
      const updatedTasks = dailyTasks.map(t => 
        t.id === taskId ? { ...t, completed: completed } : t
      )
      onTasksUpdate?.(updatedTasks)
      
      toast.success('Progress updated!')
    } catch (error) {
      toast.error('Failed to update task progress')
    }
  }

  const deleteTask = async (taskId: string) => {
    if (!confirm('Are you sure you want to delete this daily task?')) return

    try {
      await api.delete(`/daily-tasks/${taskId}`)
      const updatedTasks = dailyTasks.filter(t => t.id !== taskId)
      setDailyTasks(updatedTasks)
      onTasksUpdate?.(updatedTasks)
      toast.success('Daily task deleted successfully')
    } catch (error) {
      toast.error('Failed to delete daily task')
    }
  }

  const getProgressPercentage = (completed: number, target: number) => {
    return Math.min((completed / target) * 100, 100)
  }

  const getProgressColor = (completed: number, target: number) => {
    const percentage = getProgressPercentage(completed, target)
    if (percentage >= 100) return 'from-green-500 to-green-600'
    if (percentage >= 75) return 'from-blue-500 to-blue-600'
    if (percentage >= 50) return 'from-yellow-500 to-yellow-600'
    return 'from-red-500 to-red-600'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="w-12 h-12 bg-gradient-to-r from-slate-600 to-slate-700 rounded-xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Target className="w-6 h-6 text-white" />
          </div>
          <p className="text-slate-600 font-medium">Loading your daily tasks...</p>
          <p className="text-slate-500 text-sm mt-2">Generating tasks from templates</p>
        </div>
      </div>
    )
  }

  if (dailyTasks.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 bg-gradient-to-r from-slate-100 to-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Target className="h-10 w-10 text-slate-400" />
        </div>
        <h3 className="text-xl font-semibold text-slate-900 mb-2">No daily tasks found</h3>
        <p className="text-slate-600 mb-6 max-w-md mx-auto">
          {selectedDate ? 'No tasks scheduled for this date.' : 'Get started by creating your first daily task and track your progress.'}
        </p>
        <button
          onClick={() => onEditTask?.(null)}
          className="btn btn-primary"
        >
          <Plus className="h-5 w-5 mr-2" />
          Create Daily Task
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-slate-900">
          Daily Tasks ({dailyTasks.length})
        </h3>
        <div className="flex items-center space-x-2 text-sm text-slate-500">
          <Calendar className="h-4 w-4" />
          <span>{selectedDate ? new Date(selectedDate).toLocaleDateString() : 'Today'}</span>
        </div>
      </div>
      
      {dailyTasks.map((task, index) => (
        <div
          key={task.id}
          className="group bg-white rounded-lg border border-slate-200 p-4 shadow-sm hover:shadow-md transition-all duration-200 animate-slide-up"
          style={{ animationDelay: `${index * 0.1}s` }}
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {task.title}
              </h3>
              {task.description && (
                <p className="text-gray-600 mb-3">
                  {task.description}
                </p>
              )}
            </div>
            
            <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-all duration-200 ml-4">
              <button
                onClick={() => onEditTask?.(task)}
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

          {/* Progress Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-700">
                    Progress: {task.completed} / {task.target}
                  </span>
                </div>
                <div className="text-sm text-slate-500">
                  {Math.round(getProgressPercentage(task.completed, task.target))}% complete
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-200 rounded-full h-3">
              <div
                className={cn(
                  "h-3 rounded-full transition-all duration-300 bg-gradient-to-r",
                  getProgressColor(task.completed, task.target)
                )}
                style={{ width: `${getProgressPercentage(task.completed, task.target)}%` }}
              />
            </div>

            {/* Progress Controls */}
            <div className="flex items-center space-x-2">
              <span className="text-xs text-slate-600 mr-2">Update progress:</span>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => updateTaskProgress(task.id, Math.max(0, task.completed - 1))}
                  className="px-2 py-1 text-xs bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                  disabled={task.completed <= 0}
                >
                  -
                </button>
                <span className="px-3 py-1 text-sm font-medium bg-slate-50 rounded-md min-w-[3rem] text-center">
                  {task.completed}
                </span>
                <button
                  onClick={() => updateTaskProgress(task.id, task.completed + 1)}
                  className="px-2 py-1 text-xs bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                  disabled={task.completed >= task.target}
                >
                  +
                </button>
              </div>
            </div>

            {/* Notes */}
            {task.notes && (
              <div className="mt-2 p-2 bg-slate-50 rounded-md">
                <p className="text-xs text-slate-700">
                  <strong>Notes:</strong> {task.notes}
                </p>
              </div>
            )}

            {/* Completion Status */}
            {task.completed >= task.target && (
              <div className="flex items-center space-x-2 mt-2 p-2 bg-green-50 rounded-md">
                <Check className="h-4 w-4 text-green-600" />
                <span className="text-xs font-medium text-green-800">
                  Daily goal achieved! 🎉
                </span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
})

DailyTaskList.displayName = 'DailyTaskList'

export default DailyTaskList
