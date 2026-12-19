import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import {
  readFileSync,
  mkdtempSync,
  cpSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
test('B02 deterministic and atomic', () => {
  const builds = []
  for (let i = 0; i < 2; i++) {
    const dir = mkdtempSync(join(tmpdir(), 'bd-pack-'))
    try {
      for (const p of [
        'package.json',
        'script/build_pkg.js',
        'src/manifest.json',
        'src/companion',
      ])
        cpSync(p, join(dir, p), { recursive: true })
      const read = (p) => readFileSync(join(dir, p))
      const manifest = read('src/manifest.json')
      execFileSync(process.execPath, ['script/build_pkg.js'], { cwd: dir })
      const zip = read('dist/companion.zip')
      builds.push(zip)
      assert.equal(
        JSON.parse(manifest).version,
        JSON.parse(read('package.json')).version,
      )
      writeFileSync(
        join(dir, 'src/manifest.json'),
        JSON.stringify({ ...JSON.parse(manifest), version: '1.0.0' }),
      )
      const mismatch = spawnSync(process.execPath, ['script/build_pkg.js'], {
        cwd: dir,
      })
      assert.notEqual(mismatch.status, 0)
      assert.match(mismatch.stderr.toString(), /Version mismatch/)
      assert.deepEqual(zip, read('dist/companion.zip'))
      writeFileSync(join(dir, 'src/manifest.json'), manifest)
      assert.notEqual(
        spawnSync(process.execPath, ['script/build_pkg.js'], {
          cwd: dir,
          env: { ...process.env, INTERRUPT_BUILD: '1' },
        }).status,
        0,
      )
      assert.deepEqual(zip, read('dist/companion.zip'))
      assert.deepEqual(manifest, read('src/manifest.json'))
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }
  assert.deepEqual(builds[0], builds[1])
})
