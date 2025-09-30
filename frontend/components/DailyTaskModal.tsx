'use client'

import { useState, useEffect } from 'react'
import api from '@/lib/api'
import { DailyTask, DailyTaskRequest, DailyTaskTemplateRequest } from '@/types'
import { X, Calendar, Target, FileText } from 'lucide-react'
import toast from 'react-hot-toast'

interface DailyTaskModalProps {
  isOpen: boolean
  onClose: () => void
  onTaskCreated?: (task: DailyTask) => void
  onTaskUpdated?: (task: DailyTask) => void
  editingTask?: DailyTask | null
  selectedDate?: string
}

const DailyTaskModal = ({ 
  isOpen, 
  onClose, 
  onTaskCreated, 
  onTaskUpdated, 
  editingTask,
  selectedDate 
}: DailyTaskModalProps) => {
  const [formData, setFormData] = useState<DailyTaskTemplateRequest>({
    title: '',
    description: '',
    target: 1,
    notes: ''
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (editingTask) {
      setFormData({
        title: editingTask.title,
        description: editingTask.description,
        target: editingTask.target,
        notes: editingTask.notes
      })
    } else {
      setFormData({
        title: '',
        description: '',
        target: 1,
        notes: ''
      })
    }
  }, [editingTask, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title.trim()) {
      toast.error('Title is required')
      return
    }

    setLoading(true)
    try {
      if (editingTask) {
        // Update existing task progress
        const response = await api.put(`/daily-tasks/${editingTask.id}`, {
          completed: editingTask.completed,
          notes: formData.notes
        })
        onTaskUpdated?.(response.data.dailyTask)
        toast.success('Daily task updated successfully')
      } else {
        // Create new individual daily task for the selected date
        const taskRequest: DailyTaskRequest = {
          title: formData.title,
          description: formData.description,
          target: formData.target,
          date: selectedDate || new Date().toLocaleDateString('en-CA'),
          notes: formData.notes
        }
        const response = await api.post('/daily-tasks', taskRequest)
        onTaskCreated?.(response.data.dailyTask)
        toast.success('Daily task created successfully!')
      }
      onClose()
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to save daily task')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'target' ? parseInt(value) || 1 : value
    }))
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              {editingTask ? 'Edit Daily Task' : 'Create Daily Task'}
            </h2>
            {!editingTask && (
              <p className="text-sm text-slate-500 mt-1">
                Create a one-time daily task for {selectedDate ? new Date(selectedDate).toLocaleDateString() : 'today'}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-2">
              Task Title *
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="e.g., Send job applications"
              required
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-2">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
              placeholder="Describe what you need to do..."
            />
          </div>

          <div>
            <label htmlFor="target" className="block text-sm font-medium text-slate-700 mb-2">
              <Target className="h-4 w-4 inline mr-1" />
              Target Count *
            </label>
            <input
              type="number"
              id="target"
              name="target"
              value={formData.target}
              onChange={handleInputChange}
              min="1"
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              required
            />
          </div>

          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-slate-700 mb-2">
              <FileText className="h-4 w-4 inline mr-1" />
              Notes
            </label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              rows={2}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
              placeholder="Any additional notes or tips..."
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? 'Saving...' : (editingTask ? 'Update Task' : 'Create Task')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default DailyTaskModal
