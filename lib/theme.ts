export type Theme = 'light' | 'dark'

export const DEFAULT_THEME: Theme = 'dark'

export function applyTheme(
  classList: Pick<DOMTokenList, 'toggle'>,
  theme: Theme,
): void {
  classList.toggle('dark', theme === 'dark')
}
