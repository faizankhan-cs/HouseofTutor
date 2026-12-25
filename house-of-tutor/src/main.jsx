import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom' // 👈 Ye line add karein
import './index.css'
import App from './App.jsx'
import Notifier from './components/Notifier.jsx'
import { toast } from './components/notifier.js'

// Every alert(...) in the app now shows a styled toast instead of the
// browser's native popup.
window.alert = (message) => toast(message)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>  {/* 👈 App ko isse wrap karein */}
      <App />
      <Notifier />
    </BrowserRouter>
  </StrictMode>,
)