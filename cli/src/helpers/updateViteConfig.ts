import fsp from 'node:fs/promises'
import path from 'node:path'

import { type FileSpec } from '../types'

const buildTestBlock = (setupFile: string) => `  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['${setupFile}'],
    include: ['src/**/*.{test,spec}.{js,ts,jsx,tsx}']
  }`

/**
 *  1. Импорт `defineConfig` переключается с `'vite'` на `'vitest/config'`
 *  2. В объект конфига дописывается блок `test: { ... }`, если его ещё нет.\
 */
export const updateViteConfig = async (targetDir: string, setupFile: string): Promise<FileSpec> => {
  const filePath = path.join(targetDir, 'vite.config.ts')
  let content = await fsp.readFile(filePath, 'utf-8')

  content = content.replace(
    /(import\s+\{[^}]*\bdefineConfig\b[^}]*\}\s+from\s+['"])vite(['"])/,
    '$1vitest/config$2'
  )

  if (!/^\s*test\s*:/m.test(content)) {
    const block = buildTestBlock(setupFile)
    const endMatch = content.match(/(\s*)(\})((?:\))+)(\s*)$/)
    if (!endMatch) {
      throw new Error(
        'Не удалось определить структуру vite.config.ts для добавления секции test. '
        + 'Добавьте блок test вручную.'
      )
    }
    const [full, , closeBrace, parens, trailWs] = endMatch
    const before = content.slice(0, content.length - full.length).replace(/\s+$/, '')
    const sep = before.endsWith(',') ? '' : ','
    content = `${before}${sep}\n${block}\n${closeBrace}${parens}${trailWs}`
  }

  return {
    relativePath: filePath,
    content
  }
}

/** Импорт плагина Redact в vite.config.ts */
const REDACT_IMPORT_PATTERN
  = /^import\s+(?:\{[^}]*\bredact\b[^}]*\}|redact)\s+from\s+['"]@tanstack\/redact\/vite['"]\s*\n/gm

/** Комментарии `//` над вызовом и вызов `redact()`, включая возможное приведение `as Plugin[]` */
const REDACT_CALL_PATTERN
  = /(?:^[ \t]*\/\/[^\n]*\n)*^[ \t]*redact\([^)\n]*\)(?:\s+as\s+[\w.[\]<>]+)?,?[ \t]*\n/gm

/**
 * Удаляет плагин TanStack Redact из vite.config.ts:
 * строку импорта `@tanstack/redact/vite`, комментарий над вызовом и сам вызов `redact()`.
 *
 * Возвращает `null`, если Redact в конфиге отсутствует (например, кастомный шаблон без него).
 */
export const removeRedactFromViteConfig = async (targetDir: string): Promise<FileSpec | null> => {
  const filePath = path.join(targetDir, 'vite.config.ts')
  let content: string
  try {
    content = await fsp.readFile(filePath, 'utf-8')
  } catch {
    return null
  }
  if (!content.includes('@tanstack/redact')) {
    return null
  }

  content = content
    .replace(REDACT_IMPORT_PATTERN, '')
    .replace(REDACT_CALL_PATTERN, '')

  // Приведение `as Plugin[]` удалено вместе с вызовом — убираем ставший лишним импорт типа,
  // иначе tsc упадёт на noUnusedLocals
  const viteImportPattern = /import\s*\{[^}]*\}\s*from\s*['"]vite['"]/
  const viteImport = content.match(viteImportPattern)?.[0] ?? ''
  if (!/\bPlugin\b/.test(content.replace(viteImportPattern, ''))) {
    content = content.replace(
      viteImport,
      viteImport.replace(/,\s*type Plugin\b/, '').replace(/\btype Plugin\s*,\s*/, '')
    )
  }

  if (/\bredact\(|@tanstack\/redact/.test(content)) {
    throw new Error(
      'Не удалось полностью удалить TanStack Redact из vite.config.ts. '
      + 'Удалите плагин redact() и импорт @tanstack/redact/vite вручную.'
    )
  }

  return {
    relativePath: filePath,
    content
  }
}
