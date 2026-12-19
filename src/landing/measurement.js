// Called only for confirmed guests on the public site. OAuth starts a new document.
export function measureLanding() {
  if (window.oaiq) return
  const queue = function () {
    queue.q.push(arguments)
  }
  queue.q = []
  window.oaiq = queue
  const sdk = document.createElement('script')
  sdk.async = true
  sdk.src = 'https://bzrcdn.openai.com/sdk/oaiq.min.js'
  document.head.appendChild(sdk)
  queue('init', { pixelId: 'FbZi4WjMEaTLUNhuVDdMUJ', debug: true })
  queue('measure', 'page_viewed', {
    type: 'contents',
    contents: [{ id: 'home', name: 'INDEX12', content_type: 'page' }],
  })
}

export function measureLoginClick() {
  window.oaiq?.('measure', 'custom', { type: 'custom' }, { custom_event_name: 'google_login_click' })
}
