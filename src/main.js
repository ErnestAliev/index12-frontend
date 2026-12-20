import { createApp } from 'vue'
import { pendingTeamDestination, restoreTeamClick } from './utils/teamDestination'

const local = ['localhost', '127.0.0.1'].includes(location.hostname)
const origin = (import.meta.env.VITE_API_BASE_URL || (local ? 'http://localhost:3000' : location.origin))
  .replace(/\/+$/, '')
  .replace(/\/api$/, '')

async function boot() {
  // Notifications must keep priority over the normal session check on iOS.
  try {
    await restoreTeamClick({ preferLocation: true })
  } catch {
    /* Optional storage */
  }
  if (location.pathname === '/login-failed') {
    createApp((await import('./landing/LandingPage.vue')).default, {
      login: origin + '/auth/google',
      loginFailed: true,
    }).mount('#app')
    return
  }
  if (location.pathname === '/' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
    history.replaceState(history.state, '', '/mobile' + location.search + location.hash)
  }
  const home = ['/', '/mobile', '/mobile/'].includes(location.pathname)
  let user
  if (home && !pendingTeamDestination() && !new URLSearchParams(location.search).has('teamChat')) {
    // Guests don't need the workspace bundle, sockets or private data requests.
    const landing = import('./landing/scroll/mount.js')
    let guest = false
    const abort = new AbortController()
    const timeout = setTimeout(() => abort.abort(), 6000)
    try {
      const response = await fetch(origin + '/api/auth/me', {
        credentials: 'include',
        cache: 'no-store',
        signal: abort.signal,
      })
      guest = response.status === 401
      if (response.ok) user = await response.json()
    } catch {
      /* Keep the public page usable during API outages. */
    } finally {
      clearTimeout(timeout)
    }

    if (!user) {
      await (await landing).mountLanding({
        login: origin + '/auth/google',
        devLogin: local ? origin + '/auth/dev-login' : '',
        measure: guest && ['index12.com', 'www.index12.com'].includes(location.hostname),
      })
      return
    }
  }
  // A blocked third-party @import would reject Vite's workspace CSS preload.
  const font = document.createElement('link')
  font.rel = 'stylesheet'
  font.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap'
  document.head.appendChild(font)
  const { mountWorkspace } = await import('./workspace')
  mountWorkspace(user)
}
void boot()
