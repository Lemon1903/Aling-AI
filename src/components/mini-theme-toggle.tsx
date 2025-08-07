"use client"

import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/contexts/theme-context'

export function MiniThemeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <button
      onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
      className={`w-8 h-8 rounded-full transition-all duration-200 flex items-center justify-center ${
        theme === 'dark'
          ? 'bg-cyan-500/30 hover:bg-cyan-400/40 text-white hover:text-cyan-100'
          : 'bg-purple-500/30 hover:bg-purple-400/40 text-white hover:text-purple-100'
      }`}
      aria-label="Toggle theme"
    >
      {theme === 'light' ? (
        <Moon className="h-4 w-4" />
      ) : (
        <Sun className="h-4 w-4" />
      )}
    </button>
  )
}
