'use client'

import Auth from '@/components/Auth'
import TaskList from '@/components/TaskList'
import AddTask from '@/components/AddTask'
import { useAuth } from '@/contexts/AuthContext'

export default function Home() {
  const { session, loading, signOut, user } = useAuth()

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-white mb-8 tracking-tight">
          ✨ Task Manager
        </h1>
        
        {!session ? (
          <Auth />
        ) : (
          <div className="space-y-6">
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 flex justify-between items-center">
              <span className="text-white/90 font-medium">
                Welcome, <span className="text-emerald-400">{session.user.email}</span>
              </span>
              <button
                onClick={() => signOut()}
                className="bg-red-500/80 hover:bg-red-600/80 text-white px-4 py-2 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-900"
              >
                Sign Out
              </button>
            </div>
            <TaskList />
          </div>
        )}
      </div>
    </div>
  )
}