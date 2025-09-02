'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'

interface Task {
  id: number
  title: string
  description: string | null
  is_completed: boolean
  created_at: string
}

import AddTask from './AddTask'

export default function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  const handleNewTask = (newTask: Task) => {
    setTasks(currentTasks => [newTask, ...currentTasks])
  }

  useEffect(() => {
    fetchTasks()
    
    // Real-time subscription
    const channel = supabase
      .channel('tasks-changes')
      .on(
        'postgres_changes',
        { 
          event: 'UPDATE', 
          schema: 'public', 
          table: 'tasks' 
        },
        (payload: any) => {
          setTasks(currentTasks =>
            currentTasks.map(task =>
              task.id === payload.new.id ? { ...task, ...payload.new } : task
            )
          )
        }
      )
      .on(
        'postgres_changes',
        { 
          event: 'DELETE', 
          schema: 'public', 
          table: 'tasks' 
        },
        (payload: any) => {
          setTasks(currentTasks =>
            currentTasks.filter(task => task.id !== payload.old.id)
          )
        }
      )
      .on(
        'postgres_changes',
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'tasks' 
        },
        (payload: any) => {
          setTasks(currentTasks => [payload.new, ...currentTasks])
        }
      )
      .subscribe()

    return () => {
      channel.unsubscribe()
    }
  }, [])

  const fetchTasks = async () => {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching tasks:', error)
    } else {
      setTasks(data || [])
    }
    setLoading(false)
  }

  const toggleComplete = async (id: number, isCompleted: boolean) => {
    // Optimistically update the UI
    setTasks(currentTasks => 
      currentTasks.map(task => 
        task.id === id ? { ...task, is_completed: !isCompleted } : task
      )
    )

    const { error } = await supabase
      .from('tasks')
      .update({ is_completed: !isCompleted })
      .eq('id', id)

    if (error) {
      console.error('Error updating task:', error)
      // Revert the optimistic update on error
      setTasks(currentTasks =>
        currentTasks.map(task =>
          task.id === id ? { ...task, is_completed: isCompleted } : task
        )
      )
    }
  }

  const deleteTask = async (id: number) => {
    // Optimistically update the UI
    setTasks(currentTasks => currentTasks.filter(task => task.id !== id))

    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting task:', error)
      // Revert the optimistic update on error
      await fetchTasks()
    }
  }

  if (loading) return <div className="text-center text-white">Loading tasks...</div>

  return (
    <div className="space-y-6">
      <AddTask onTaskAdded={handleNewTask} />
      <div className="bg-white/10 backdrop-blur-lg p-6 rounded-xl shadow-lg">
        <h3 className="text-xl font-semibold mb-4 text-white">Your Tasks</h3>
        
        {tasks.length === 0 ? (
        <div className="text-white/70 text-center py-8">
          <svg className="w-16 h-16 mx-auto mb-4 text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
          </svg>
          <p>No tasks yet. Add one above!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div 
              key={task.id} 
              className="group flex items-center justify-between p-4 border border-white/10 rounded-lg bg-white/5 hover:bg-white/10 transition-colors duration-200"
            >
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={task.is_completed}
                    onChange={() => toggleComplete(task.id, task.is_completed)}
                    className="peer h-5 w-5 cursor-pointer appearance-none rounded border border-white/20 bg-white/5 checked:border-emerald-500 checked:bg-emerald-500 hover:border-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                  />
                  <svg
                    className="pointer-events-none absolute top-0.5 left-0.5 h-4 w-4 opacity-0 peer-checked:opacity-100 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/>
                  </svg>
                </div>
                <div className={task.is_completed ? 'line-through text-white/50' : 'text-white'}>
                  <h4 className="font-medium">{task.title}</h4>
                  {task.description && (
                    <p className="text-sm text-white/70 mt-1">{task.description}</p>
                  )}
                </div>
              </div>
              
              <button
                onClick={() => deleteTask(task.id)}
                className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-900 rounded-lg p-1"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  )
}