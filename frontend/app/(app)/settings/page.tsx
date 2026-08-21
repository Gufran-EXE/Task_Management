'use client'

import { useState } from 'react'
import { Moon, Sun, Check, LogOut } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useTaskContext } from '@/context/TaskContext'
import { ThemeColor } from '@/types'
import Avatar from '@/components/ui/Avatar'
import { GUEST_USER } from '@/lib/mockData'
import { usersApi } from '@/lib/api'
import { useRouter } from 'next/navigation'
import clsx from 'clsx'

type SettingsTab = 'profile' | 'theme' | 'color'

const COLOR_OPTIONS: { value: ThemeColor; label: string; hex: string }[] = [
  { value: 'amber',   label: 'Amber',   hex: '#F59E0B' },
  { value: 'blue',    label: 'Blue',    hex: '#3B82F6' },
  { value: 'pink',    label: 'Pink',    hex: '#EC4899' },
  { value: 'rose',    label: 'Rose',    hex: '#F43F5E' },
  { value: 'emerald', label: 'Emerald', hex: '#10B981' },
  { value: 'black',   label: 'Black',   hex: '#111827' },
]

export default function SettingsPage() {
  const { isDark, toggleDark, color, setColor } = useTheme()
  const { currentUser, setCurrentUser, logout } = useTaskContext()
  const router = useRouter()
  const [tab, setTab] = useState<SettingsTab>('profile')

  const user = currentUser ?? GUEST_USER

  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [title, setTitle] = useState(user.title ?? '')
  const [username, setUsername] = useState(user.username ?? '')
  const [saved, setSaved] = useState(false)

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    const updates = { name, email, title, username }
    if (currentUser) {
      setCurrentUser({ ...currentUser, ...updates })
    }
    // Persist to API if connected
    try {
      await usersApi.updateMe(updates)
    } catch { /* non-fatal if offline */ }
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  const TABS: { id: SettingsTab; label: string }[] = [
    { id: 'profile', label: 'Profile' },
    { id: 'theme',   label: 'Theme' },
    { id: 'color',   label: 'Color' },
  ]

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
        <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">Settings</h1>
      </div>

      <div className="flex flex-col sm:flex-row flex-1 overflow-hidden">
        {/* Side nav — horizontal tabs on mobile, vertical sidebar on sm+ */}
        <div className="sm:w-44 flex-shrink-0 border-b sm:border-b-0 sm:border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 sm:py-4 sm:px-3">
          <div className="flex sm:flex-col overflow-x-auto gap-1 px-3 sm:px-0 py-2 sm:py-0">
            <p className="hidden sm:block text-[10px] font-semibold uppercase tracking-widest text-gray-400 px-2 mb-2">Preferences</p>
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={clsx(
                  'flex-shrink-0 text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap',
                  tab === t.id
                    ? 'accent-bg text-white'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8">
          {/* Profile */}
          {tab === 'profile' && (
            <div className="max-w-lg">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">Profile</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Manage your personal information</p>

              {/* Avatar */}
              <div className="flex items-center gap-4 mb-6">
                <Avatar user={user} size="lg" />
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{user.name}</p>
                  <p className="text-xs text-gray-400">{user.email}</p>
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-accent text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-accent text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="e.g. Product Designer"
                    className="w-full text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-accent text-gray-900 dark:text-white placeholder-gray-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    className="w-full text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-accent text-gray-900 dark:text-white"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-5 py-2.5 accent-bg rounded-xl text-sm font-semibold hover:opacity-90 transition-all"
                  >
                    {saved ? <><Check size={14} /> Saved!</> : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-5 py-2.5 border border-red-200 dark:border-red-900 text-red-500 rounded-xl text-sm font-semibold hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <LogOut size={14} />
                    Leave Workspace
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Theme */}
          {tab === 'theme' && (
            <div className="max-w-sm">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">Theme</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Choose between light and dark mode</p>

              <div className="space-y-3">
                {/* Light */}
                <button
                  onClick={() => isDark && toggleDark()}
                  className={clsx(
                    'w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all',
                    !isDark
                      ? 'border-accent bg-accent/5'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  )}
                >
                  <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center shadow-sm">
                    <Sun size={18} className="text-amber-500" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">Light</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Bright and clean interface</p>
                  </div>
                  {!isDark && (
                    <div className="w-5 h-5 rounded-full accent-bg flex items-center justify-center">
                      <Check size={11} className="text-white" />
                    </div>
                  )}
                </button>

                {/* Dark */}
                <button
                  onClick={() => !isDark && toggleDark()}
                  className={clsx(
                    'w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all',
                    isDark
                      ? 'border-accent bg-accent/5'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  )}
                >
                  <div className="w-10 h-10 rounded-lg bg-gray-900 border border-gray-700 flex items-center justify-center">
                    <Moon size={18} className="text-blue-400" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">Dark</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Easy on the eyes at night</p>
                  </div>
                  {isDark && (
                    <div className="w-5 h-5 rounded-full accent-bg flex items-center justify-center">
                      <Check size={11} className="text-white" />
                    </div>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Color */}
          {tab === 'color' && (
            <div className="max-w-sm">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">Color Mode</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Pick an accent color for the interface</p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {COLOR_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setColor(opt.value)}
                    className={clsx(
                      'flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all',
                      color === opt.value
                        ? 'border-gray-900 dark:border-white'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    )}
                  >
                    <div
                      className="w-10 h-10 rounded-full relative flex items-center justify-center"
                      style={{ backgroundColor: opt.hex }}
                    >
                      {color === opt.value && <Check size={16} className="text-white" />}
                    </div>
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
