'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { ThemeColor } from '@/types'

interface ThemeContextType {
  isDark: boolean
  toggleDark: () => void
  color: ThemeColor
  setColor: (color: ThemeColor) => void
}

const ThemeContext = createContext<ThemeContextType>({
  isDark: false,
  toggleDark: () => {},
  color: 'blue',
  setColor: () => {},
})

const COLOR_VARS: Record<ThemeColor, { accent: string; foreground: string }> = {
  amber:   { accent: '#F59E0B', foreground: '#fff' },
  blue:    { accent: '#3B82F6', foreground: '#fff' },
  pink:    { accent: '#EC4899', foreground: '#fff' },
  rose:    { accent: '#F43F5E', foreground: '#fff' },
  emerald: { accent: '#10B981', foreground: '#fff' },
  black:   { accent: '#111827', foreground: '#fff' },
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false)
  const [color, setColorState] = useState<ThemeColor>('blue')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const savedDark = localStorage.getItem('pyramid-dark') === 'true'
    const savedColor = (localStorage.getItem('pyramid-color') as ThemeColor) || 'blue'
    setIsDark(savedDark)
    setColorState(savedColor)
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    const root = document.documentElement
    if (isDark) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.setItem('pyramid-dark', String(isDark))
  }, [isDark, mounted])

  useEffect(() => {
    if (!mounted) return
    const root = document.documentElement
    const vars = COLOR_VARS[color]
    root.style.setProperty('--accent', vars.accent)
    root.style.setProperty('--accent-foreground', vars.foreground)
    localStorage.setItem('pyramid-color', color)
  }, [color, mounted])

  const toggleDark = () => setIsDark(prev => !prev)
  const setColor = (c: ThemeColor) => setColorState(c)

  return (
    <ThemeContext.Provider value={{ isDark, toggleDark, color, setColor }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
