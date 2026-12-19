import { brand } from './workspace.js'
document.querySelector('header').prepend(brand())
const $ = (s) => document.querySelector(s)
async function show(kind) {
  const section = $('section')
  section.replaceChildren()
  const manage = $('#manage')
  manage.hidden = true
  manage.removeAttribute('href')
  $('#pair').disabled = $('#refresh').disabled = true
  const code = $('#code').value
  $('#code').value = ''
  $('details').open = false
  const p = await chrome.runtime
    .sendMessage({
      kind,
      code,
      endpoint: $('#base').value,
    })
    .catch(() => ({ error: 'Unavailable' }))
  $('#pair').disabled = $('#refresh').disabled = false
  if (p.connections && !p.error) {
    manage.href = p.connections
    manage.hidden = false
  }
  section.textContent = p.error || p.project
  for (const item of p.items || []) {
    const link = document.createElement('a')
    link.textContent = item.label
    const status = document.createElement('span')
    status.className = 'tag ' + item.state
    status.textContent = item.state
    link.append(status)
    link.href = item.url
    link.target = '_blank'
    link.rel = 'noopener'
    section.append(link)
  }
}
$('#pair').onclick = () => show('pair')
$('#refresh').onclick = () => show('status')
show('status')
