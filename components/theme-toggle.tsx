'use client'

import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'
import { applyTheme, DEFAULT_THEME, type Theme } from '@/lib/theme'

const OPTIONS: { theme: Theme; label: string; Icon: typeof Sun }[] = [
  { theme: 'light', label: 'Light theme', Icon: Sun },
  { theme: 'dark', label: 'Dark theme', Icon: Moon },
]

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME)

  function select(next: Theme) {
    applyTheme(document.documentElement.classList, next)
    setTheme(next)
  }

  return (
    <div className="flex items-center gap-1">
      {OPTIONS.map(({ theme: option, label, Icon }) => (
        <button
          key={option}
          type="button"
          aria-label={label}
          aria-pressed={theme === option}
          onClick={() => select(option)}
          className={cn(
            'rounded-full p-2 transition-colors',
            theme === option
              ? 'bg-primary/10 text-primary'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          <Icon className="size-4" />
        </button>
      ))}
    </div>
  )
}
