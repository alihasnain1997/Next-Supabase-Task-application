'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

interface Task {
  id: number
  title: string
  description: string | null
  is_completed: boolean
  created_at: string
}

interface AddTaskProps {
  onTaskAdded?: (task: Task) => void
}

export default function AddTask({ onTaskAdded }: AddTaskProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    setLoading(true)
    
    const { data, error } = await supabase
      .from('tasks')
      .insert([{ 
        title, 
        description,
        created_at: new Date().toISOString(),
        is_completed: false
      }])
      .select()
      .single()

    if (error) {
      alert(error.message)
    } else {
      // Clear the form
      setTitle('')
      setDescription('')
      // Notify parent component about the new task
      if (data && onTaskAdded) {
        onTaskAdded(data as Task)
      }
    }
    
    setLoading(false)
  }

  return (
    <form onSubmit={handleAddTask} className="bg-white/10 backdrop-blur-lg p-6 rounded-xl shadow-lg">
      <h3 className="text-xl font-semibold mb-4 text-white">Add New Task</h3>
      
      <div className="space-y-4">
        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-4 py-3 bg-white/5 border border-white/10 text-white placeholder-white/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors duration-200"
        />
        
        <textarea
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full px-4 py-3 bg-white/5 border border-white/10 text-white placeholder-white/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors duration-200 resize-none"
        />
        
        <button
          type="submit"
          disabled={loading}
          className="bg-emerald-500/80 text-white px-6 py-3 rounded-lg font-medium hover:bg-emerald-600/80 disabled:opacity-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-gray-900 flex items-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Adding...</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/>
              </svg>
              <span>Add Task</span>
            </>
          )}
        </button>
      </div>
    </form>
  )
}