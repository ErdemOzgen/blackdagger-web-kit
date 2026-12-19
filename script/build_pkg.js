import {
  readFileSync,
  mkdirSync,
  renameSync,
  mkdtempSync,
  rmSync,
} from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
const files = [
  'manifest.json',
  ...[
    'client.js',
    'panel.html',
    'panel.js',
    'worker.js',
    'demo.html',
    'demo.js',
    'scenario.js',
    'style.css',
    'workspace.js',
    'workspace.css',
    'blackdagger.png',
    'Inter-LICENSE.txt',
    'inter-latin-400-normal.woff2',
    'inter-latin-600-normal.woff2',
    'inter-latin-ext-400-normal.woff2',
    'inter-latin-ext-600-normal.woff2',
  ].map((n) => 'companion/' + n),
]
mkdirSync('dist', { recursive: true })
const temp = mkdtempSync('dist/stage-')
try {
  const manifest = JSON.parse(readFileSync('src/manifest.json'))
  if (manifest.version !== JSON.parse(readFileSync('package.json')).version)
    throw Error('Version mismatch')
  if (
    [
      'permissions',
      'host_permissions',
      'content_scripts',
      'optional_host_permissions',
    ].some((k) => manifest[k]?.length)
  )
    throw Error('Permission drift')
  const archive = resolve(temp, 'companion.zip')
  execFileSync('python3', [
    '-B',
    '-c',
    `import sys,zipfile,pathlib
with zipfile.ZipFile(sys.argv[1],"w",zipfile.ZIP_DEFLATED) as z:
 for name in sys.argv[2:]:
  p=pathlib.Path("src")/name
  if p.is_symlink() or not p.stat().st_size: raise ValueError("unsafe file")
  z.writestr(zipfile.ZipInfo(name),p.read_bytes(),zipfile.ZIP_DEFLATED)`,
    archive,
    ...files,
  ])
  if (process.env.INTERRUPT_BUILD === '1') throw Error('Interrupted')
  renameSync(archive, 'dist/companion.zip')
} finally {
  rmSync(temp, { recursive: true, force: true })
}
