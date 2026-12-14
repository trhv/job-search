export type NavTab = {
  href: string
  label: string
}

export const NAV_TABS: NavTab[] = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/tracker', label: 'Tracker' },
  { href: '/watchlist', label: 'Watchlist' },
  { href: '/links', label: 'Links' },
  { href: '/behavioral-qa', label: 'Behavioral' },
  { href: '/technical-qa', label: 'Technical' },
  { href: '/tips', label: 'Tips' },
  { href: '/markdown', label: 'Markdown' },
]
