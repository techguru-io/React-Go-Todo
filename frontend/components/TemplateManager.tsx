'use client'

import { useState, useEffect } from 'react'
import api from '@/lib/api'
import { DailyTaskTemplate } from '@/types'
import { X, Edit, Trash2, Plus, Target, Calendar, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'

interface TemplateManagerProps {
  isOpen: boolean
  onClose: () => void
  onTemplateCreated?: () => void
}

const TemplateManager = ({ isOpen, onClose, onTemplateCreated }: TemplateManagerProps) => {
  const [templates, setTemplates] = useState<DailyTaskTemplate[]>([])
  const [loading, setLoading] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<DailyTaskTemplate | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    target: 1,
    notes: ''
  })

  useEffect(() => {
    if (isOpen) {
      fetchTemplates()
    }
  }, [isOpen])

  const fetchTemplates = async () => {
    try {
      setLoading(true)
      const response = await api.get('/daily-task-templates')
      setTemplates(response.data.templates || [])
    } catch (error) {
      toast.error('Failed to fetch templates')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title.trim()) {
      toast.error('Title is required')
      return
    }

    try {
      setLoading(true)
      await api.post('/daily-task-templates', formData)
      toast.success('Template created successfully!')
      setFormData({ title: '', description: '', target: 1, notes: '' })
      setShowCreateForm(false)
      fetchTemplates()
      onTemplateCreated?.()
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create template')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateTemplate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title.trim() || !editingTemplate) {
      toast.error('Title is required')
      return
    }

    try {
      setLoading(true)
      await api.put(`/daily-task-templates/${editingTemplate.id}`, formData)
      toast.success('Template updated successfully!')
      setFormData({ title: '', description: '', target: 1, notes: '' })
      setEditingTemplate(null)
      fetchTemplates()
      onTemplateCreated?.()
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update template')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteTemplate = async (templateId: string) => {
    if (!confirm('Are you sure you want to delete this template? This will not affect existing daily tasks.')) {
      return
    }

    try {
      setLoading(true)
      await api.delete(`/daily-task-templates/${templateId}`)
      toast.success('Template deleted successfully!')
      fetchTemplates()
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to delete template')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateTasks = async (templateId: string) => {
    try {
      setLoading(true)
      const response = await api.post(`/daily-task-templates/${templateId}/generate`)
      toast.success(`Generated ${response.data.count} daily tasks for the next 30 days!`)
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to generate tasks')
    } finally {
      setLoading(false)
    }
  }

  const startEdit = (template: DailyTaskTemplate) => {
    setEditingTemplate(template)
    setFormData({
      title: template.title,
      description: template.description,
      target: template.target,
      notes: template.notes
    })
    setShowCreateForm(true)
  }

  const cancelEdit = () => {
    setEditingTemplate(null)
    setFormData({ title: '', description: '', target: 1, notes: '' })
    setShowCreateForm(false)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">Daily Task Templates</h2>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {!showCreateForm ? (
            <>
              <div className="flex items-center justify-between mb-6">
                <p className="text-slate-600">
                  Manage your daily task templates. Templates automatically generate daily tasks.
                </p>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="btn btn-primary"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Create Template
                </button>
              </div>

              {loading && templates.length === 0 ? (
                <div className="flex items-center justify-center py-16">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-gradient-to-r from-slate-600 to-slate-700 rounded-xl flex items-center justify-center mx-auto mb-4 animate-pulse">
                      <Target className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-slate-600 font-medium">Loading templates...</p>
                  </div>
                </div>
              ) : templates.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-20 h-20 bg-gradient-to-r from-slate-100 to-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Target className="h-10 w-10 text-slate-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">No templates found</h3>
                  <p className="text-slate-600 mb-6 max-w-md mx-auto">
                    Create your first template to automatically generate daily tasks.
                  </p>
                  <button
                    onClick={() => setShowCreateForm(true)}
                    className="btn btn-primary"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Create Template
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {templates.map((template) => (
                    <div
                      key={template.id}
                      className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-all duration-200"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            {template.title}
                          </h3>
                          {template.description && (
                            <p className="text-gray-600 mb-3">
                              {template.description}
                            </p>
                          )}
                          <div className="flex items-center space-x-4 text-sm text-slate-500">
                            <div className="flex items-center space-x-1">
                              <Target className="h-4 w-4" />
                              <span>Target: {template.target}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4" />
                              <span>Daily Recurring</span>
                            </div>
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              template.isActive 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {template.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2 ml-4">
                          <button
                            onClick={() => handleGenerateTasks(template.id)}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                            title="Generate tasks for next 30 days"
                          >
                            <RefreshCw className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => startEdit(template)}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                            title="Edit template"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteTemplate(template.id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                            title="Delete template"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {template.notes && (
                        <div className="mt-2 p-2 bg-slate-50 rounded-md">
                          <p className="text-xs text-slate-700">
                            <strong>Notes:</strong> {template.notes}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <form onSubmit={editingTemplate ? handleUpdateTemplate : handleCreateTemplate} className="space-y-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-slate-900">
                  {editingTemplate ? 'Edit Template' : 'Create Template'}
                </h3>
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div>
                <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-2">
                  Template Title *
                </label>
                <input
                  type="text"
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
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
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                  placeholder="Describe what this template will generate..."
                />
              </div>

              <div>
                <label htmlFor="target" className="block text-sm font-medium text-slate-700 mb-2">
                  <Target className="h-4 w-4 inline mr-1" />
                  Daily Target Count *
                </label>
                <input
                  type="number"
                  id="target"
                  value={formData.target}
                  onChange={(e) => setFormData(prev => ({ ...prev, target: parseInt(e.target.value) || 1 }))}
                  min="1"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  required
                />
              </div>

              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-slate-700 mb-2">
                  Notes
                </label>
                <textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  rows={2}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                  placeholder="Any additional notes or tips..."
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={cancelEdit}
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
                  {loading ? 'Saving...' : (editingTemplate ? 'Update Template' : 'Create Template')}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default TemplateManager
