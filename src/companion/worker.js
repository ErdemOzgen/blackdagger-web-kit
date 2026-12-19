import { read, base } from './client.js'
let pairing
let grant
// Selection must be lost even if the user switches out and back between checks.
chrome.tabs.onActivated.addListener(({ tabId }) => {
  if (grant && grant.tabId !== tabId) grant = undefined
})
chrome.tabs.onRemoved.addListener((tabId) => {
  if (grant?.tabId === tabId) grant = undefined
})
const page = chrome.runtime.getURL('companion/')
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (sender.id !== chrome.runtime.id) return
  if (sender.url === page + 'demo.html' && sender.tab && sender.documentId) {
    const doc = sender.documentId
    if (msg.kind === 'revoke') {
      if (grant?.doc === doc) grant = undefined
      reply(null)
      return
    }
    if (!['grant', 'consent'].includes(msg.kind)) return
    chrome.tabs
      .query({ active: true, lastFocusedWindow: true })
      .then((tabs) => {
        if (tabs[0]?.id !== sender.tab.id) return reply(null)
        if (msg.kind === 'grant')
          grant = { doc, tabId: sender.tab.id, id: crypto.randomUUID() }
        reply(grant?.doc === doc ? grant.id : null)
      })
      .catch(() => reply(null))
    return true
  }
  if (sender.url !== page + 'panel.html') return
  async function handle() {
    if (msg.kind === 'pair') {
      const endpoint = base(msg.endpoint)
      pairing = undefined
      const response = await fetch(endpoint + 'api/v2/pair', {
        method: 'POST',
        credentials: 'omit',
        redirect: 'error',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: msg.code }),
        signal: AbortSignal.timeout(5000),
      })
      if (!response.ok)
        throw Error(response.status === 403 ? 'Forbidden' : 'Unavailable')
      const data = await response.json()
      if (data.schema !== 2 || !data.token || !data.projectId)
        throw Error('Incompatible')
      pairing = { endpoint, token: data.token, project: data.projectId }
    }
    if (!pairing) throw Error('Pair first')
    const { token, project, endpoint } = pairing
    const p = await read(endpoint, 'workflows', token)
    if (!Array.isArray(p.items)) throw Error('Malformed')
    const items = p.items
      .filter(
        (x) =>
          x.projectId === project &&
          /^[\w-]+$/.test(x.workflowId) &&
          [
            'failed',
            'unknown',
            'running',
            'succeeded',
            'idle',
            'cancelled',
          ].includes(x.state),
      )
      .map((x) => ({
        label: x.workflowId,
        state: x.state,
        url:
          endpoint +
          (x.runId
            ? '#run/' +
              encodeURIComponent(x.workflowId) +
              '/' +
              encodeURIComponent(x.runId)
            : '#workflow/' + encodeURIComponent(x.workflowId)),
      }))
    return { project, items, connections: endpoint + '#connections' }
  }
  handle()
    .then(reply)
    .catch((e) =>
      reply({
        error: [
          'Forbidden',
          'Pair first',
          'Malformed',
          'Offline',
          'Timeout',
          'Empty',
          'Incompatible',
          'ServerError',
          'RateLimited',
          'Unauthorized',
        ].includes(e.message)
          ? e.message
          : 'Unavailable',
      }),
    )
  return true
})
