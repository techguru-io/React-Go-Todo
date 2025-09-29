'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import api from '@/lib/api'
import { Task, TaskRequest } from '@/types'
import { X, Save } from 'lucide-react'
import toast from 'react-hot-toast'

interface TaskModalProps {
  task?: Task
  onClose: () => void
  onTaskSaved?: () => void
}

interface TaskForm {
  title: string
  description: string
}

export default function TaskModal({ task, onClose, onTaskSaved }: TaskModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const isEditing = !!task

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskForm>({
    defaultValues: {
      title: task?.title || '',
      description: task?.description || '',
    },
  })

  useEffect(() => {
    if (task) {
      reset({
        title: task.title,
        description: task.description,
      })
    }
  }, [task, reset])

  const onSubmit = async (data: TaskForm) => {
    setIsLoading(true)
    try {
      if (isEditing) {
        await api.put(`/tasks/${task.id}`, data)
        toast.success('Task updated successfully!')
      } else {
        await api.post('/tasks', data)
        toast.success('Task created successfully!')
      }
      onTaskSaved?.()
      onClose()
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to save task')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-strong max-w-lg w-full animate-scale-in">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              isEditing 
                ? 'bg-gradient-to-r from-amber-500 to-amber-600' 
                : 'bg-gradient-to-r from-slate-600 to-slate-700'
            }`}>
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                {isEditing ? 'Edit Task' : 'Create New Task'}
              </h3>
              <p className="text-sm text-slate-500">
                {isEditing ? 'Update your task details' : 'Add a new task to your list'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all duration-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          <div className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">
                Task Title *
              </label>
              <input
                {...register('title', {
                  required: 'Title is required',
                  maxLength: {
                    value: 100,
                    message: 'Title must be less than 100 characters',
                  },
                })}
                type="text"
                className={`input ${errors.title ? 'input-error' : ''}`}
                placeholder="Enter task title"
              />
              {errors.title && (
                <p className="mt-2 text-sm text-red-600 animate-slide-down">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                Description
              </label>
              <textarea
                {...register('description', {
                  maxLength: {
                    value: 500,
                    message: 'Description must be less than 500 characters',
                  },
                })}
                rows={4}
                className={`input resize-none ${errors.description ? 'input-error' : ''}`}
                placeholder="Enter task description (optional)"
              />
              {errors.description && (
                <p className="mt-2 text-sm text-red-600 animate-slide-down">
                  {errors.description.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {isEditing ? 'Updating...' : 'Creating...'}
                </div>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {isEditing ? 'Update Task' : 'Create Task'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
