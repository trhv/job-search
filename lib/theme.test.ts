import { describe, expect, it } from 'vitest'
import { applyTheme, DEFAULT_THEME } from './theme'

function classSet(initial: string[] = []) {
  const classes = new Set(initial)
  return {
    classes,
    toggle(token: string, force?: boolean) {
      const on = force ?? !classes.has(token)
      if (on) classes.add(token)
      else classes.delete(token)
      return on
    },
  }
}

describe('applyTheme', () => {
  it('adds the dark class for dark', () => {
    const list = classSet()
    applyTheme(list, 'dark')
    expect(list.classes.has('dark')).toBe(true)
  })

  it('removes the dark class for light', () => {
    const list = classSet(['dark', 'h-full'])
    applyTheme(list, 'light')
    expect(list.classes.has('dark')).toBe(false)
    expect(list.classes.has('h-full')).toBe(true)
  })

  it('is idempotent', () => {
    const list = classSet(['dark'])
    applyTheme(list, 'dark')
    applyTheme(list, 'dark')
    expect(list.classes.has('dark')).toBe(true)
  })

  it('defaults to dark', () => {
    expect(DEFAULT_THEME).toBe('dark')
  })
})
