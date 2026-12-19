import { plan, intent, approve, reviewed, valid } from './scenario.js'
import { mountWorkspace } from './workspace.js'
const content = document.querySelector('#demo-content')
// The worker verifies the exact demo URL. Move focus inside this document
// without changing its address or requesting access to another tab.
function section(key, label, id) {
  return {
    key,
    label,
    href: 'demo.html',
    follow() {
      const target = document.getElementById(id)
      target.tabIndex = -1
      target.focus({ preventScroll: true })
      target.scrollIntoView({ block: 'nearest' })
      shell.select(key)
    },
  }
}
const shell = mountWorkspace(document.querySelector('#workspace'), {
  edition: 'Web Kit',
  version: chrome.runtime.getManifest().version,
  navigation: [
    { group: 'Workspace' },
    section('overview', 'Overview', 'demo-content'),
    section('reports', 'Reports', 'report'),
    { group: 'Review' },
    section('pair', 'Recorder', 'recorder'),
    section('timeline', 'Sequence', 'sequence'),
  ],
})
shell.project.textContent = 'Workspace  /  Web Kit'
shell.ready.textContent = 'Local demo'
shell.view.append(content)
shell.select('overview')
const $ = (s) => document.querySelector(s)
let revision = 0,
  mode = 'stopped',
  draft,
  grant,
  epoch,
  generation = 0,
  views = 0,
  filters = 0
const result = []
const consent = (kind = 'consent') =>
  chrome.runtime.sendMessage({ kind }).catch(() => null)
const active = () => !document.hidden && document.hasFocus()
function state(text) {
  $('#state').textContent = text
  $('#state').dataset.mode = mode
  $('#state').dataset.done = text === 'Completed once'
}
function end(reason) {
  generation++
  if (epoch) void consent('revoke')
  grant = null
  epoch = null
  mode = 'stopped'
  state(reason)
  $('#pause').textContent = 'Pause'
}
function show() {
  $('ol').replaceChildren()
  for (const step of draft?.steps || []) {
    const item = document.createElement('li')
    const action = document.createElement('b'),
      target = document.createElement('span')
    action.textContent = step.action
    target.textContent = step.targetId + (step.valueRef ? ' · This month' : '')
    item.append(step.stepId, action, target)
    $('ol').append(item)
  }
}
function observe(n) {
  if (mode !== 'recording' || !active() || draft.steps.length !== n - 1) return
  draft = plan(revision, n)
  show()
}
function counts() {
  $('#count').textContent =
    'Reports opened ' + views + ' · Filters applied ' + filters
}
$('#reports-tab').onclick = (e) => {
  views++
  $('#period').disabled = false
  counts()
  if (e.isTrusted) observe(1)
}
$('#period').onchange = (e) => {
  filters++
  $('#summary-table').hidden = e.target.value !== 'this-month'
  counts()
  if (e.isTrusted && !$('#summary-table').hidden) observe(2)
}
$('#expect').onclick = () => {
  if (!$('#summary-table').hidden) observe(3)
}
$('#record').onclick = async (e) => {
  if (!e.isTrusted || !active()) return
  end('Select this tab')
  const token = generation
  const scope = await consent('grant')
  if (!scope || !active() || token !== generation) return
  epoch = scope
  mode = 'recording'
  draft = plan(++revision, 0)
  state('● Recording this tab')
  show()
}
$('#pause').onclick = () => {
  if (mode === 'paused') {
    mode = 'recording'
    state('● Recording this tab')
    $('#pause').textContent = 'Pause'
  } else if (mode === 'recording') {
    mode = 'paused'
    state('Paused')
    $('#pause').textContent = 'Resume'
  } else if (mode === 'playing') end('Paused · approval required')
}
$('#stop').onclick = () => end('Stopped · review required')
$('#revoke').onclick = async () => {
  end('Revoking demo access')
  await consent('revoke')
  draft = null
  result.length = 0
  $('pre').textContent = ''
  show()
  state('Demo access revoked')
}
$('#intent').oninput = () => {
  end('Edited · review required')
  draft = null
  show()
}
$('#preview').onclick = () => {
  end('Review draft')
  draft = intent($('#intent').value, ++revision)
  if (!draft) state('Select a control')
  show()
}
$('#approve').onclick = async (e) => {
  if (!e.isTrusted || !active()) return
  if (!valid(draft) || mode !== 'stopped')
    return state('Complete and stop the draft first')
  const token = generation,
    scope = await consent('grant')
  if (token !== generation || !scope || !active()) return
  epoch = scope
  grant = approve(draft, scope)
  state('Approved for one replay')
}
function match(step) {
  const nodes = [...document.querySelectorAll('#' + step.targetId)]
  if (nodes.length > 1) for (const n of nodes) n.classList.add('candidate')
  return nodes
}
$('#play').onclick = async () => {
  if (mode !== 'stopped' || !reviewed(draft, epoch, grant))
    return state('Approval required')
  grant = null
  mode = 'playing'
  const token = ++generation
  result.length = 0
  $('pre').textContent = ''
  for (const s of draft.steps) {
    const nodes = match(s)
    if (nodes.length !== 1)
      return end(
        nodes.length
          ? 'Select one of the highlighted controls'
          : 'Missing control',
      )
  }
  for (const s of draft.steps) {
    state('Playing · ' + s.stepId)
    const start = performance.now()
    await new Promise((resolve) => setTimeout(resolve, 1000))
    const scope = await consent()
    if (token !== generation) return
    if (!active() || scope !== epoch || !scope) return end('Approval required')
    const nodes = match(s)
    if (nodes.length !== 1) return end('Selection changed')
    const el = nodes[0]
    if (el.disabled || !el.checkVisibility() || el.closest('form'))
      return end('Unavailable control')
    if (s.action === 'openView' && el.tagName === 'BUTTON') el.click()
    else if (s.action === 'selectFilter' && el.tagName === 'SELECT') {
      el.value = 'this-month'
      el.dispatchEvent(new Event('change'))
    } else if (s.action !== 'expectVisible' || el.tagName !== 'TABLE')
      return end('Invalid control')
    result.push({
      stepId: s.stepId,
      duration: Math.round(performance.now() - start),
      state: 'completed',
      errorClass: null,
    })
    $('pre').textContent = result.map((r) => JSON.stringify(r)).join('\n')
  }
  end('Completed once')
}
function leave() {
  end('Stopped · fresh approval required')
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) leave()
})
window.addEventListener('pagehide', leave)
window.addEventListener('blur', leave)
setInterval(async () => {
  const old = epoch
  if (old && old !== (await consent()) && old === epoch) leave()
}, 300)
