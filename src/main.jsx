import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ThemeProvider } from './context/ThemeContext'
import { reloadOnceForNewBuild } from './components/common/ErrorBoundary'

// Vite raises this when a preloaded chunk of an older build is gone.
window.addEventListener('vite:preloadError', () => { reloadOnceForNewBuild() })

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
