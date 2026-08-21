'use client'

import { useEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useTaskContext } from '@/context/TaskContext'

export default function AuthCallbackInner() {
  const router = useRouter()
  const params = useSearchParams()
  const { setApiToken } = useTaskContext()
  const handled = useRef(false)

  useEffect(() => {
    // Guard against double-firing in React strict mode
    if (handled.current) return
    handled.current = true

    const token = params.get('token')
    const name  = params.get('name')
    const email = params.get('email')
    const id    = params.get('id')

    if (token && name && email && id) {
      const initials = name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)

      // Store token first so the auth guard in layout sees it immediately
      if (typeof window !== 'undefined') {
        localStorage.setItem('pyramid-token', token)
      }

      setApiToken(token, { id, name, email, initials })
      router.replace('/tasks')
    } else {
      // Missing params — go back to login
      router.replace('/')
    }
  }, [params, router, setApiToken])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-gray-200 dark:border-gray-700 border-t-blue-500 animate-spin" />
        <p className="text-sm text-gray-500 dark:text-gray-400">Signing you in with Google...</p>
      </div>
    </div>
  )
}
