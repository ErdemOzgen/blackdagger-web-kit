import test from 'node:test'
import assert from 'node:assert/strict'
import {
  plan,
  intent,
  valid,
  approve,
  reviewed,
} from '../src/companion/scenario.js'
test('B01 B05 B07', () => {
  const p = plan(),
    grant = approve(p, 'tab')
  assert.deepEqual(
    intent('Open Reports, select This month, then wait for Summary', 1),
    p,
  )
  assert.deepEqual(intent('Raporlar’ı aç, Bu ay’ı seç ve Özet’i bekle', 1), p)
  assert.equal(intent('Click that button', 1), null)
  assert.ok(reviewed(p, 'tab', grant))
  assert.ok(!reviewed(p, 'other', grant))
  for (const wrong of [
    plan(2),
    { ...p, steps: p.steps.toReversed() },
    { ...p, surfaceId: 'page' },
    { ...p, raw: 'QA_PRIVATE_47' },
    { macro: [] },
  ]) {
    assert.ok(!reviewed(wrong, 'tab', grant))
  }
  p.steps[0].action = 'script'
  assert.ok(!valid(p))
})
