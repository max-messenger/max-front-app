import { MaxUI } from '@maxhub/max-ui'
import { type PropsWithChildren, useEffect, useMemo, useState } from 'react'

import { APP_COLOR_THEMES, type AppColorScheme, type AppColorTheme, AppThemeContext } from './theme.context'

const COLOR_SCHEME_STORAGE_KEY = 'color-scheme'
const COLOR_THEME_STORAGE_KEY = 'color-theme'

function isAppColorScheme(value: unknown): value is AppColorScheme {
  return value === 'light' || value === 'dark'
}

function isAppColorTheme(value: unknown): value is AppColorTheme {
  return APP_COLOR_THEMES.includes(value as AppColorTheme)
}

function getInitialColorScheme(): AppColorScheme {
  const savedColorScheme = window.localStorage.getItem(COLOR_SCHEME_STORAGE_KEY)
  if (isAppColorScheme(savedColorScheme)) {
    return savedColorScheme
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function getInitialColorTheme(): AppColorTheme {
  const savedColorTheme = window.localStorage.getItem(COLOR_THEME_STORAGE_KEY)
  return isAppColorTheme(savedColorTheme) ? savedColorTheme : 'base'
}

export function AppThemeProvider({ children }: PropsWithChildren) {
  const [colorScheme, setColorScheme] = useState<AppColorScheme>(getInitialColorScheme)
  const [colorTheme, setColorTheme] = useState<AppColorTheme>(getInitialColorTheme)

  useEffect(() => {
    document.documentElement.dataset.colorScheme = colorScheme
    window.localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, colorScheme)
  }, [colorScheme])

  useEffect(() => {
    document.documentElement.dataset.colorTheme = colorTheme
    window.localStorage.setItem(COLOR_THEME_STORAGE_KEY, colorTheme)
  }, [colorTheme])

  const contextValue = useMemo(
    () => ({
      colorScheme,
      toggleColorScheme() {
        setColorScheme(currentColor => (currentColor === 'dark' ? 'light' : 'dark'))
      },
      colorTheme,
      applyColorTheme(nextColorTheme: AppColorTheme) {
        setColorTheme(nextColorTheme)
      }
    }),
    [colorScheme, colorTheme]
  )

  return (
    <AppThemeContext.Provider value={contextValue}>
      <MaxUI colorScheme={colorScheme} colorTheme={colorTheme}>
        {children}
      </MaxUI>
    </AppThemeContext.Provider>
  )
}
