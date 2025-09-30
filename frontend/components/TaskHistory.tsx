'use client'

import { useState, useEffect } from 'react'
import api from '@/lib/api'
import { DailyTask } from '@/types'
import { Calendar, TrendingUp, Target, BarChart3, ArrowLeft, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'

interface TaskHistoryProps {
  onClose: () => void
}

const TaskHistory = ({ onClose }: TaskHistoryProps) => {
  const [dailyTasks, setDailyTasks] = useState<DailyTask[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'all'>('week')

  useEffect(() => {
    fetchTaskHistory()
  }, [selectedPeriod])

  const fetchTaskHistory = async () => {
    try {
      setLoading(true)
      const limit = selectedPeriod === 'week' ? 7 : selectedPeriod === 'month' ? 30 : 90
      const response = await api.get(`/daily-tasks/history?limit=${limit}`)
      setDailyTasks(response.data.dailyTasks || [])
    } catch (error) {
      toast.error('Failed to fetch task history')
      setDailyTasks([])
    } finally {
      setLoading(false)
    }
  }

  const getTasksByDate = (date: string) => {
    return dailyTasks.filter(task => task.date.split('T')[0] === date)
  }

  const getUniqueDates = () => {
    const dates = Array.from(new Set(dailyTasks.map(task => task.date.split('T')[0])))
    return dates.sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
  }

  const getDailyStats = (date: string) => {
    const tasks = getTasksByDate(date)
    const totalTarget = tasks.reduce((sum, task) => sum + task.target, 0)
    const totalCompleted = tasks.reduce((sum, task) => sum + task.completed, 0)
    const completedTasks = tasks.filter(task => task.completed >= task.target).length
    const completionRate = totalTarget > 0 ? (totalCompleted / totalTarget) * 100 : 0
    
    return {
      totalTarget,
      totalCompleted,
      completedTasks,
      completionRate,
      totalTasks: tasks.length
    }
  }

  const getOverallStats = () => {
    const totalTarget = dailyTasks.reduce((sum, task) => sum + task.target, 0)
    const totalCompleted = dailyTasks.reduce((sum, task) => sum + task.completed, 0)
    const completedTasks = dailyTasks.filter(task => task.completed >= task.target).length
    const completionRate = totalTarget > 0 ? (totalCompleted / totalTarget) * 100 : 0
    const uniqueDates = getUniqueDates().length
    
    return {
      totalTarget,
      totalCompleted,
      completedTasks,
      completionRate,
      totalTasks: dailyTasks.length,
      activeDays: uniqueDates
    }
  }

  const getCompletionColor = (rate: number) => {
    if (rate >= 100) return 'text-green-600'
    if (rate >= 75) return 'text-blue-600'
    if (rate >= 50) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getCompletionBgColor = (rate: number) => {
    if (rate >= 100) return 'bg-green-50 border-green-200'
    if (rate >= 75) return 'bg-blue-50 border-blue-200'
    if (rate >= 50) return 'bg-yellow-50 border-yellow-200'
    return 'bg-red-50 border-red-200'
  }

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-slate-600 to-slate-700 rounded-xl flex items-center justify-center mx-auto mb-4 animate-pulse">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <p className="text-slate-600 font-medium">Loading task history...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const overallStats = getOverallStats()
  const uniqueDates = getUniqueDates()

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-900 flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Task History & Analytics
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Period Selector */}
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Performance Overview</h3>
            <div className="flex space-x-1 bg-slate-100 rounded-lg p-1">
              {(['week', 'month', 'all'] as const).map((period) => (
                <button
                  key={period}
                  onClick={() => setSelectedPeriod(period)}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-all duration-200 ${
                    selectedPeriod === period
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {period === 'week' ? 'Last 7 days' : period === 'month' ? 'Last 30 days' : 'All time'}
                </button>
              ))}
            </div>
          </div>

          {/* Overall Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="card card-elevated">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <Target className="w-5 h-5 text-white" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-slate-500">Total Progress</p>
                  <p className="text-lg font-bold text-slate-900">
                    {overallStats.totalCompleted}/{overallStats.totalTarget}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="card card-elevated">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-slate-500">Completion Rate</p>
                  <p className={`text-lg font-bold ${getCompletionColor(overallStats.completionRate)}`}>
                    {Math.round(overallStats.completionRate)}%
                  </p>
                </div>
              </div>
            </div>
            
            <div className="card card-elevated">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-slate-500">Goals Achieved</p>
                  <p className="text-lg font-bold text-slate-900">
                    {overallStats.completedTasks}/{overallStats.totalTasks}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="card card-elevated">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-amber-500 to-amber-600 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-slate-500">Active Days</p>
                  <p className="text-lg font-bold text-slate-900">
                    {overallStats.activeDays}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Daily Breakdown */}
          <div>
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Daily Performance</h3>
            {uniqueDates.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-600">No task history found for the selected period.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {uniqueDates.map((date) => {
                  const stats = getDailyStats(date)
                  const tasks = getTasksByDate(date)
                  
                  return (
                    <div
                      key={date}
                      className={`border rounded-lg p-4 ${getCompletionBgColor(stats.completionRate)}`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <Calendar className="h-4 w-4 text-slate-500" />
                          <span className="font-medium text-slate-900">
                            {new Date(date).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <span className={`text-sm font-medium ${getCompletionColor(stats.completionRate)}`}>
                            {Math.round(stats.completionRate)}% complete
                          </span>
                          <span className="text-sm text-slate-500">
                            {stats.completedTasks}/{stats.totalTasks} goals achieved
                          </span>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        {tasks.map((task) => (
                          <div key={task.id} className="flex items-center justify-between bg-white/50 rounded-lg p-3">
                            <div className="flex-1">
                              <h4 className="font-medium text-slate-900">{task.title}</h4>
                              {task.description && (
                                <p className="text-sm text-slate-600 mt-1">{task.description}</p>
                              )}
                            </div>
                            <div className="flex items-center space-x-3">
                              <div className="text-right">
                                <div className="text-sm font-medium text-slate-900">
                                  {task.completed}/{task.target}
                                </div>
                                <div className="text-xs text-slate-500">progress</div>
                              </div>
                              <div className={`w-2 h-8 rounded-full ${
                                task.completed >= task.target ? 'bg-green-500' : 'bg-slate-200'
                              }`} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default TaskHistory
