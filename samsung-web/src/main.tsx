import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './styles/global.css'

createRoot(document.getElementById('root')!).render(
  <App />
)

// Notify Samsung host shell that the app is ready to display
try {
  if (window.parent && window.parent !== window) {
    window.parent.postMessage('LGPTV_APP_READY', '*')
  }
} catch (_) {}

// Bridge: receive TV_KEY from host and synthesize keydown inside iframe
window.addEventListener('message', (evt: MessageEvent) => {
  const data: any = evt.data
  if (!data || data.type !== 'TV_KEY') return

  const code: number = Number(data.code) || 0
  const keyName: string = typeof data.key === 'string' ? data.key : ''

  const keyboardEvent = new KeyboardEvent('keydown', {
    key: keyName,
    bubbles: true,
    cancelable: true,
  })

  try {
    // Ensure legacy properties are readable by handlers using keyCode/which
    Object.defineProperty(keyboardEvent, 'keyCode', { get: () => code })
    Object.defineProperty(keyboardEvent, 'which', { get: () => code })
  } catch {}

  document.dispatchEvent(keyboardEvent)
})
