'use client'

import { useState } from 'react'
import { DailyTaskTemplateRequest } from '@/types'
import { Briefcase, Share2, Users, Github, X, Plus } from 'lucide-react'

interface PredefinedTasksProps {
  onTaskSelected: (task: DailyTaskTemplateRequest) => void
  onClose: () => void
}

const predefinedTasks: DailyTaskTemplateRequest[] = [
  {
    title: 'Send Job Applications',
    description: 'Apply to software development positions and submit resumes',
    target: 20,
    notes: 'Focus on companies that match your skills and interests. Track applications in a spreadsheet.'
  },
  {
    title: 'Post Articles to Social Media',
    description: 'Share technical articles, insights, or updates on LinkedIn, Twitter, and other platforms',
    target: 3,
    notes: 'Engage with your network and share valuable content to build your professional presence.'
  },
  {
    title: 'Send Friend Requests to Talented Developers',
    description: 'Connect with other developers on LinkedIn, GitHub, and professional networks',
    target: 10,
    notes: 'Focus on developers whose work you admire or who work at companies you\'re interested in.'
  },
  {
    title: 'Improve Portfolio and GitHub',
    description: 'Work on personal projects, update portfolio, contribute to open source, or improve GitHub profile',
    target: 1,
    notes: 'Commit code, update README files, add new projects, or improve existing ones.'
  },
  {
    title: 'Practice Coding Challenges',
    description: 'Solve coding problems on LeetCode, HackerRank, or similar platforms',
    target: 5,
    notes: 'Focus on algorithms and data structures to improve technical interview skills.'
  },
  {
    title: 'Read Technical Articles',
    description: 'Read blog posts, documentation, or technical articles to stay updated',
    target: 3,
    notes: 'Follow tech blogs, read documentation for new technologies, or study best practices.'
  },
  {
    title: 'Network and Attend Events',
    description: 'Attend virtual meetups, webinars, or networking events',
    target: 1,
    notes: 'Join online tech communities, attend virtual conferences, or participate in coding challenges.'
  },
  {
    title: 'Update Resume and Cover Letters',
    description: 'Tailor resume and cover letters for specific job applications',
    target: 5,
    notes: 'Customize applications for each position, highlighting relevant skills and experience.'
  }
]

const getTaskIcon = (title: string) => {
  if (title.includes('Job') || title.includes('Application')) return Briefcase
  if (title.includes('Social') || title.includes('Post')) return Share2
  if (title.includes('Friend') || title.includes('Network')) return Users
  if (title.includes('Portfolio') || title.includes('GitHub')) return Github
  return Plus
}

const PredefinedTasks = ({ onTaskSelected, onClose }: PredefinedTasksProps) => {
  const [selectedTasks, setSelectedTasks] = useState<Set<number>>(new Set())

  const handleTaskToggle = (index: number) => {
    const newSelected = new Set(selectedTasks)
    if (newSelected.has(index)) {
      newSelected.delete(index)
    } else {
      newSelected.add(index)
    }
    setSelectedTasks(newSelected)
  }

  const handleAddSelected = () => {
    selectedTasks.forEach(index => {
      onTaskSelected(predefinedTasks[index])
    })
    onClose()
  }

  const handleAddAll = () => {
    predefinedTasks.forEach(task => {
      onTaskSelected(task)
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">Predefined Daily Tasks</h2>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <p className="text-slate-600 mb-4">
              Choose from these common daily tasks for developers. You can select multiple tasks or add all of them at once.
            </p>
            <div className="flex items-center space-x-3">
              <button
                onClick={handleAddAll}
                className="btn btn-primary"
              >
                <Plus className="h-5 w-5 mr-2" />
                Add All Tasks
              </button>
              {selectedTasks.size > 0 && (
                <button
                  onClick={handleAddSelected}
                  className="btn btn-secondary"
                >
                  Add Selected ({selectedTasks.size})
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {predefinedTasks.map((task, index) => {
              const Icon = getTaskIcon(task.title)
              const isSelected = selectedTasks.has(index)
              
              return (
                <div
                  key={index}
                  className={`border rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                  onClick={() => handleTaskToggle(index)}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      isSelected
                        ? 'bg-blue-500 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-900 mb-1">{task.title}</h3>
                      <p className="text-sm text-slate-600 mb-2">{task.description}</p>
                      <div className="flex items-center space-x-4 text-xs text-slate-500">
                        <span>Target: {task.target}</span>
                        <span>Recurring Daily</span>
                      </div>
                      {task.notes && (
                        <p className="text-xs text-slate-500 mt-2 italic">
                          💡 {task.notes}
                        </p>
                      )}
                    </div>
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                      isSelected
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-slate-300'
                    }`}>
                      {isSelected && (
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-6 pt-6 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                {selectedTasks.size} task{selectedTasks.size !== 1 ? 's' : ''} selected
              </p>
              <div className="flex items-center space-x-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors"
                >
                  Cancel
                </button>
                {selectedTasks.size > 0 && (
                  <button
                    onClick={handleAddSelected}
                    className="btn btn-primary"
                  >
                    Add Selected Tasks
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PredefinedTasks
