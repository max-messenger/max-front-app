import { redact } from '@tanstack/redact/vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'
import { defineConfig, type Plugin } from 'vite'

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    // TanStack Redact — альтернативный runtime для React с меньшим размером бандла.
    // Импорты react/react-dom в коде не меняются: плагин подменяет рантайм при сборке.
    // `as Plugin[]` нужен потому, что redact() объявлен как возвращающий any.
    // Отключение: удалить плагин и зависимость @tanstack/redact (или флаг CLI --no-redact)
    redact() as Plugin[],
    // Отчёт о размере бандла: npm run analyze → stats.html
    ...(mode === 'analyze'
      ? [visualizer({
        filename: 'stats.html',
        template: 'treemap',
        gzipSize: true
      })]
      : [])
  ],
  resolve: {
    tsconfigPaths: true
  }
}))
