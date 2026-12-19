const codes = {
  401: 'Unauthorized',
  403: 'Forbidden',
  429: 'RateLimited',
  500: 'ServerError',
}
export function base(input) {
  const u = new URL(input)
  if (
    u.protocol !== 'http:' ||
    u.hostname !== '127.0.0.1' ||
    u.username ||
    u.password ||
    u.search ||
    u.hash
  )
    throw Error('InvalidEndpoint')
  return u.href.replace(/\/?$/, '/')
}
export async function read(endpoint, route, token, fetcher = fetch) {
  const url = base(endpoint)
  let response, body
  try {
    response = await fetcher(url + 'api/v2/' + route, {
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
      headers: { Authorization: 'Bearer ' + token },
      signal: AbortSignal.timeout(5000),
    })
    body = await response.text()
  } catch (e) {
    throw Error(e.name === 'TimeoutError' ? 'Timeout' : 'Offline')
  }
  if (!response.ok) throw Error(codes[response.status] || 'Unavailable')
  if (!body.trim()) throw Error('Empty')
  let result
  try {
    result = JSON.parse(body)
  } catch {
    throw Error('Malformed')
  }
  if (result?.schema !== 2) throw Error('Incompatible')
  return result
}
