import { Select } from '@maxhub/max-ui'

import { APP_COLOR_THEMES, type AppColorTheme, useAppTheme } from '@/shared/theme'

import styles from './ColorThemeSelect.module.scss'

const COLOR_THEME_LABELS: Record<AppColorTheme, string> = {
  base: 'Базовая',
  nature: 'Nature',
  neon: 'Neon',
  moscow: 'Москва',
  lebedev: 'Лебедев',
  feb23: '23 февраля',
  mar8: '8 марта'
}

const colorThemeOptions = APP_COLOR_THEMES.map(colorTheme => ({
  value: colorTheme,
  label: COLOR_THEME_LABELS[colorTheme]
}))

export function ColorThemeSelect() {
  const { colorTheme, applyColorTheme } = useAppTheme()

  return (
    <Select
      className={styles.select}
      size="medium"
      aria-label="Цветовая тема"
      value={colorTheme}
      options={colorThemeOptions}
      onValueChange={applyColorTheme}
    />
  )
}
