import { type ColorThemeType } from '@maxhub/max-ui'
import { createContext } from 'react'

export type AppColorScheme = 'light' | 'dark'

/** Цветовая тема оформления (набор тем из MAX UI) */
export type AppColorTheme = ColorThemeType

export const APP_COLOR_THEMES: readonly AppColorTheme[] = [
  'base', 'nature', 'neon', 'moscow', 'lebedev', 'feb23', 'mar8'
]

export type AppThemeContextValue = {
  colorScheme: AppColorScheme
  toggleColorScheme: () => void
  colorTheme: AppColorTheme
  applyColorTheme: (colorTheme: AppColorTheme) => void
}

export const AppThemeContext = createContext<AppThemeContextValue | null>(null)
