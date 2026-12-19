const approvedSteps = [
  { stepId: 's1', action: 'openView', targetId: 'reports-tab' },
  {
    stepId: 's2',
    action: 'selectFilter',
    targetId: 'period',
    valueRef: 'this-month',
  },
  { stepId: 's3', action: 'expectVisible', targetId: 'summary-table' },
]
export const plan = (revision = 1, n = 3) => ({
  scenarioId: 'monthly-overview',
  revision,
  surfaceId: 'local-demo',
  steps: structuredClone(approvedSteps.slice(0, n)),
})
export function valid(p) {
  return (
    Number.isSafeInteger(p?.revision) &&
    p.revision > 0 &&
    Array.isArray(p.steps) &&
    p.steps.length === 3 &&
    JSON.stringify(p) === JSON.stringify(plan(p.revision))
  )
}
export function intent(text, rev) {
  return [
    'Open Reports, select This month, then wait for Summary',
    'Raporlar’ı aç, Bu ay’ı seç ve Özet’i bekle',
  ].includes(text)
    ? plan(rev)
    : null
}
export function approve(p, scope) {
  if (!valid(p) || !scope) return null
  return JSON.stringify([p, scope])
}
export function reviewed(p, scope, grant) {
  return !!grant && approve(p, scope) === grant
}
