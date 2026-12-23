'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { NAV_TABS } from '@/lib/nav-tabs'
import { ThemeToggle } from '@/components/theme-toggle'

const IS_STATIC_EXPORT = process.env.NEXT_PUBLIC_STATIC_EXPORT === 'true'

export function AppNav() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3 sm:gap-6 sm:px-6">
        <span className="shrink-0 font-mono text-xs font-medium uppercase tracking-[0.14em] text-brass">
          Job Search
        </span>
        <nav className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
          {NAV_TABS.map((tab) => {
            const active =
              pathname.startsWith(tab.href) || (pathname === '/' && tab.href === '/dashboard')
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  'shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {tab.label}
              </Link>
            )
          })}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {IS_STATIC_EXPORT && (
            <span className="hidden rounded-full border border-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground sm:inline-block">
              Read-only
            </span>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
