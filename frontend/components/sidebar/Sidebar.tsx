'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import clsx from 'clsx'
import {
  CheckSquare, FolderKanban, Settings, ChevronLeft, ChevronRight,
  LogOut, Moon, Sun, X,
} from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import { useTaskContext } from '@/context/TaskContext'
import { useTheme } from '@/context/ThemeContext'
import { GUEST_USER } from '@/lib/mockData'

const NAV = [
  { href: '/tasks',    label: 'Tasks',    icon: CheckSquare },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
]

interface SidebarProps {
  onClose?: () => void
}

export default function Sidebar({ onClose }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { currentUser, logout } = useTaskContext()
  const { isDark, toggleDark } = useTheme()
  const [collapsed, setCollapsed] = useState(false)

  const user = currentUser ?? GUEST_USER

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  const handleNavClick = () => {
    // Close mobile drawer on nav
    onClose?.()
  }

  return (
    <aside
      className={clsx(
        'relative flex flex-col h-full border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 transition-all duration-300 flex-shrink-0',
        collapsed ? 'w-14' : 'w-56'
      )}
    >
      {/* Mobile close button */}
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 md:hidden p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400"
        >
          <X size={16} />
        </button>
      )}

      {/* Desktop collapse toggle */}
      <button
        onClick={() => setCollapsed(v => !v)}
        className="hidden md:flex absolute -right-3 top-6 z-10 w-6 h-6 rounded-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 items-center justify-center shadow-sm hover:shadow transition-shadow"
        aria-label="Toggle sidebar"
      >
        {collapsed ? (
          <ChevronRight size={12} className="text-gray-500" />
        ) : (
          <ChevronLeft size={12} className="text-gray-500" />
        )}
      </button>

      {/* Logo */}
      <div className={clsx(
        'flex items-center gap-2.5 px-4 py-4 border-b border-gray-100 dark:border-gray-800',
        collapsed && 'justify-center px-2'
      )}>
        <div className="w-8 h-8 rounded-lg accent-bg flex items-center justify-center flex-shrink-0">
          <svg width="16" height="16" viewBox="0 0 32 32" fill="none">
            <path d="M16 4L28 26H4L16 4Z" fill="white" fillOpacity="0.9" />
          </svg>
        </div>
        {!collapsed && (
          <span className="font-bold text-gray-900 dark:text-white text-base tracking-tight">Pyramid</span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-2 space-y-0.5 overflow-y-auto">
        {!collapsed && (
          <p className="px-2 text-[10px] font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-600 mb-2">
            Workspace
          </p>
        )}
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              onClick={handleNavClick}
              className={clsx(
                'flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm font-medium transition-colors',
                collapsed && 'justify-center',
                active
                  ? 'accent-bg text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
              )}
              title={collapsed ? label : undefined}
            >
              <Icon size={16} className="flex-shrink-0" />
              {!collapsed && label}
            </Link>
          )
        })}
      </nav>

      {/* Bottom section */}
      <div className="border-t border-gray-100 dark:border-gray-800 px-2 py-3 space-y-0.5">
        {/* Theme toggle */}
        <button
          onClick={toggleDark}
          className={clsx(
            'w-full flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors',
            collapsed && 'justify-center'
          )}
          title={isDark ? 'Light mode' : 'Dark mode'}
        >
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
          {!collapsed && <span>{isDark ? 'Light mode' : 'Dark mode'}</span>}
        </button>

        {/* Settings */}
        <Link
          href="/settings"
          onClick={handleNavClick}
          className={clsx(
            'flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm font-medium transition-colors',
            collapsed && 'justify-center',
            pathname.startsWith('/settings')
              ? 'accent-bg text-white'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
          )}
          title={collapsed ? 'Settings' : undefined}
        >
          <Settings size={16} className="flex-shrink-0" />
          {!collapsed && 'Settings'}
        </Link>

        {/* User row */}
        <div className={clsx(
          'flex items-center gap-2 rounded-lg px-2 py-2 mt-1',
          collapsed && 'justify-center'
        )}>
          <Avatar user={user} size="sm" />
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">{user.name}</p>
              <p className="text-[10px] text-gray-400 dark:text-gray-500 truncate">{user.title}</p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={handleLogout}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-red-500 transition-colors"
              title="Logout"
            >
              <LogOut size={14} />
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}
