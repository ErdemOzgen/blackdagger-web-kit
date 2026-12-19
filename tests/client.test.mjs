import test from 'node:test'
import assert from 'node:assert/strict'
import { read, base } from '../src/companion/client.js'
const root = 'http://127.0.0.1:8080/demo/'
for (const [status, body, code] of [
  [401, '', 'Unauthorized'],
  [403, '', 'Forbidden'],
  [429, '', 'RateLimited'],
  [500, '', 'ServerError'],
  [200, '', 'Empty'],
  [200, '{', 'Malformed'],
  [200, '{}', 'Incompatible'],
  [0, '', 'Offline'],
  [0, 'TimeoutError', 'Timeout'],
]) {
  test('G10 K06 ' + code, async () => {
    let calls = 0
    await assert.rejects(
      read(root, 'workflows', 'fixture', async (url) => {
        calls++
        assert.equal(url, root + 'api/v2/workflows')
        if (!status) throw new DOMException('', body)
        return new Response(body, { status })
      }),
      { message: code },
    )
    assert.equal(calls, 1)
  })
}
test('G05 G10 valid', async () => {
  assert.throws(() => base('https://foreign.invalid/'))
  const m = await read(
    root,
    'workflows',
    'fixture',
    async () => new Response('{"schema":2,"items":[{"workflowId":"one"}]}'),
  )
  assert.deepEqual(m.items, [{ workflowId: 'one' }])
})
