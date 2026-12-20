// Read-only checks, no account cookies or real invitation tokens required.
import assert from 'node:assert/strict'
const host = process.argv[2] || 'www.index12.com'
assert.ok(['www.index12.com', 'index12-frontend-96k6.onrender.com'].includes(host))
const web = 'https://' + host
const api = 'https://api.index12.com'
async function request(path, status = 200, origin = web) {
  const r = await fetch(origin + path, { redirect: 'manual', signal: AbortSignal.timeout(20000),
    headers: origin === api ? { Origin: web } : {} })
  assert.equal(r.status, status, path + ' HTTP ' + r.status)
  return r
}
const main = await (await request('/')).text()
const src = main.match(/src="(\/assets\/index-[^"]+\.js)"/)?.[1]
assert.ok(src)
assert.ok((await (await request(src)).text()).includes(api))
for (const path of ['/mobile?utm_source=check', '/login-failed', '/workspace-invite/render-check']) {
  assert.ok((await (await request(path)).text()).includes(src))
}
const release = await (await request('/app-release.json')).json()
assert.match(release.version, /^[\da-f]{40}$/)
if (process.argv[3]) assert.equal(release.version, process.argv[3])
for (const path of ['/team-sw.js','/calendar-sw.js','/team-click-store.js','/app-release.json','/team-start.js']) {
  const r = await request(path)
  assert.match(r.headers.get('cache-control'), /no-store/)
  assert.doesNotMatch(r.headers.get('content-type'), /html/)
  if (path === '/team-start.js') assert.ok((await r.text()).includes(src))
}
for (const suffix of ['', '/']) {
  const token = 'render_smoke_' + crypto.randomUUID()
  const r = await request('/team/' + token + suffix)
  assert.match(r.headers.get('cache-control'), /no-store/)
  assert.equal(r.headers.get('referrer-policy'), 'same-origin')
  const body = await r.text()
  assert.ok(body.includes('href="/team-manifest/' + token + '"'))
  assert.match(body, /src="\/team-start.js"/)
  assert.doesNotMatch(body, /manifest\.webmanifest|oaiq/)
  const manifest = await request('/team-manifest/' + token, 404)
  assert.match(manifest.headers.get('content-type'), /json/)
}
await request('/team/short', 404)
const guest = await request('/api/auth/me', 401, api)
assert.equal(guest.headers.get('access-control-allow-origin'), web)
const google = new URL((await request('/auth/google', 302, api)).headers.get('location'))
assert.equal(google.hostname, 'accounts.google.com')
assert.equal(new URL(google.searchParams.get('redirect_uri')).origin, api)
for (const name of ['mcp', 'team-mcp']) {
  const data = await (await request('/.well-known/oauth-protected-resource/' + name, 200, api)).json()
  assert.equal(data.resource, api + '/' + name)
}
console.log(host, release.version, 'OK')
