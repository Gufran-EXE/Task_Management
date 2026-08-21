'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTaskContext } from '@/context/TaskContext'
import Sidebar from '@/components/sidebar/Sidebar'
import { Menu } from 'lucide-react'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { currentUser } = useTaskContext()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [checked, setChecked] = useState(false)

  // Auth guard — redirect to login if no user and no saved token
  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('pyramid-token') : null
    // Give a short delay so the callback page can write the token first
    const timer = setTimeout(() => {
      if (!token && !currentUser) {
        router.replace('/')
      } else {
        setChecked(true)
      }
    }, 100)
    return () => clearTimeout(timer)
  }, [currentUser, router])

  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="w-8 h-8 rounded-full border-4 border-gray-200 dark:border-gray-700 border-t-accent animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — always visible on md+, drawer on mobile */}
      <div
        className={`
          fixed inset-y-0 left-0 z-30 md:relative md:z-auto
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main */}
      <main className="flex-1 overflow-y-auto min-w-0">
        {/* Mobile top bar */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500"
          >
            <Menu size={18} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md accent-bg flex items-center justify-center">
              <svg width="12" height="12" viewBox="0 0 32 32" fill="none">
                <path d="M16 4L28 26H4L16 4Z" fill="white" fillOpacity="0.9" />
              </svg>
            </div>
            <span className="font-bold text-sm text-gray-900 dark:text-white">Pyramid</span>
          </div>
        </div>

        {children}
      </main>
    </div>
  )
}
