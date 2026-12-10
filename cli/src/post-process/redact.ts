import fs from 'node:fs/promises'
import path from 'node:path'

import { removeRedactFromViteConfig, writeFiles } from '@helpers'

import { logger, Spinner } from '../logger'
import { type FileSpec } from '../types'

const REDACT_PACKAGE = '@tanstack/redact'

interface PackageJson {
  dependencies: Record<string, string>
  [key: string]: unknown
}

async function buildPackageJson(targetDir: string): Promise<FileSpec | null> {
  const filePath = path.join(targetDir, 'package.json')
  const pkgJson = JSON.parse(await fs.readFile(filePath, 'utf-8')) as PackageJson
  if (!(REDACT_PACKAGE in (pkgJson.dependencies ?? {}))) {
    return null
  }
  delete pkgJson.dependencies[REDACT_PACKAGE]
  const content = JSON.stringify(pkgJson, null, 2)

  return {
    relativePath: filePath,
    content
  }
}

/**
 * Отключает TanStack Redact в созданном проекте: удаляет зависимость из package.json
 * и плагин `redact()` из vite.config.ts. Код приложения не меняется —
 * он импортирует react/react-dom напрямую, Redact подменял рантайм только на этапе сборки.
 *
 * В режиме dry-run файлы не правятся, в лог выводится план.
 */
export async function removeRedact(targetDir: string, dryRun = false): Promise<void> {
  const spinner = new Spinner(dryRun ? '[dry-run] Отключение TanStack Redact...' : 'Отключение TanStack Redact...')
  spinner.start()

  try {
    if (dryRun) {
      logger.info('  [edit]   package.json (-@tanstack/redact)')
      logger.info('  [edit]   vite.config.ts (-redact plugin, -unused type Plugin import)')
      spinner.stop('[dry-run] План отключения Redact сформирован')
      return
    }

    const files = (await Promise.all([
      buildPackageJson(targetDir),
      removeRedactFromViteConfig(targetDir)
    ])).filter((file): file is FileSpec => file !== null)

    if (files.length === 0) {
      spinner.stop()
      logger.warn('TanStack Redact не найден в шаблоне — отключение пропущено')
      return
    }

    await writeFiles(files, targetDir)
    spinner.stop('TanStack Redact отключён')
  } catch (error) {
    spinner.stop()
    logger.error('Ошибка отключения TanStack Redact')
    if (error instanceof Error) {
      logger.error(error.message)
    }
  }
}
