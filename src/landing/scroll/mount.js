import './approval.css'
import page from './page.html?raw'
import styles from './page.css?raw'
import { measureLanding, measureLoginClick } from '../measurement'

export async function mountLanding({ login, devLogin, measure }) {
  document.title = 'INDEX12 — финансы коммерческой недвижимости'
  document.querySelector('meta[name="viewport"]').content = 'width=device-width, initial-scale=1, viewport-fit=cover'
  document.querySelector('meta[name="theme-color"]').content = '#ffffff'
  const style = document.createElement('style')
  style.textContent = styles
  document.head.append(style)
  document.body.id = 'top'
  const root = document.getElementById('app')
  root.innerHTML = page
  for (const link of root.querySelectorAll('a[href="https://api.index12.com/auth/google"]')) {
    link.href = login
    if (measure) link.addEventListener('click', measureLoginClick)
  }
  if (devLogin) {
    const local = document.createElement('a')
    local.href = devLogin
    local.textContent = 'Dev login'
    root.append(local)
  }
  await import('./app.js')
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  if (measure) measureLanding()
}
