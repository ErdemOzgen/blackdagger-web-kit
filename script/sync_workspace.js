// Explicit maintainer action. Ordinary builds only use the pinned local sources.
import { copyFileSync } from 'node:fs'
for (const file of [
  'workspace.js',
  'workspace.css',
  'blackdagger.png',
  'Inter-LICENSE.txt',
  'inter-latin-400-normal.woff2',
  'inter-latin-600-normal.woff2',
  'inter-latin-ext-400-normal.woff2',
  'inter-latin-ext-600-normal.woff2',
]) {
  copyFileSync(
    new URL(
      '../../blackdagger/internal/management/web/' + file,
      import.meta.url,
    ),
    new URL('../src/companion/' + file, import.meta.url),
  )
}
